import { getServiceById } from '../data/serviceCatalog';
import { getDocumentSpec, SUPPORTED_DOCUMENT_TYPES } from '../data/supportedDocuments';
import {
  DocumentCategory,
  DocumentConfidence,
  DocumentIdentificationResult,
  DocumentQuality,
  DocumentQualityCheckResult,
  LanguageCode,
  SupportedDocumentType,
} from '../types';
import { redactSensitiveIds } from './redact';

export interface DocumentValidationReport {
  result: DocumentQualityCheckResult;
  missingRequiredDocIds: string[];
  hasBlurryWarning: boolean;
  hasMissingDocuments: boolean;
}

const VALID_CATEGORIES = new Set<DocumentCategory>([
  'identity_proof',
  'address_proof',
  'income_proof',
  'declaration',
  'certificate',
  'application_receipt',
  'rejection_letter',
  'land_record',
  'photo',
  'other',
]);

const VALID_CONFIDENCES = new Set<DocumentConfidence>(['low', 'medium', 'high']);
const VALID_QUALITIES = new Set<DocumentQuality>(['ok', 'blurry', 'cropped', 'too_dark', 'partial']);
const VALID_DOC_TYPES = new Set<SupportedDocumentType>(SUPPORTED_DOCUMENT_TYPES);

export function fileToBase64(file: Blob): Promise<{ base64: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const commaIdx = dataUrl.indexOf(',');
      if (commaIdx === -1) {
        reject(new Error('Could not read image data.'));
        return;
      }
      const header = dataUrl.slice(0, commaIdx);
      const mimeMatch = /^data:([^;]+);base64$/.exec(header);
      const mimeType = mimeMatch ? mimeMatch[1] : file.type || 'image/jpeg';
      resolve({
        base64: dataUrl.slice(commaIdx + 1),
        mimeType,
      });
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

/**
 * Sends an uploaded/photographed document image to Gemini vision for structured classification,
 * quality evaluation, and conservative metadata extraction without storing images or ID numbers.
 */
export async function identifyDocumentFromBlob(
  file: Blob
): Promise<DocumentIdentificationResult> {
  const { base64, mimeType } = await fileToBase64(file);

  const response = await fetch('/api/gemini/identify-document', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      imageBase64: base64,
      mimeType,
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error || 'Document identification failed.');
  }

  const docType: SupportedDocumentType = VALID_DOC_TYPES.has(data.document_type)
    ? data.document_type
    : 'unknown';
  const docCategory: DocumentCategory = VALID_CATEGORIES.has(data.document_category)
    ? data.document_category
    : getDocumentSpec(docType).category;
  const confidence: DocumentConfidence = VALID_CONFIDENCES.has(data.confidence)
    ? data.confidence
    : 'low';
  const quality: DocumentQuality = VALID_QUALITIES.has(data.quality) ? data.quality : 'partial';

  const issueDate =
    typeof data.issue_date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(data.issue_date)
      ? data.issue_date
      : null;
  const expiryDate =
    typeof data.expiry_date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(data.expiry_date)
      ? data.expiry_date
      : null;
  const issuingAuthority =
    typeof data.issuing_authority === 'string' && data.issuing_authority.trim()
      ? redactSensitiveIds(data.issuing_authority.trim())
      : null;
  const uncertainFields = Array.isArray(data.uncertain_fields)
    ? data.uncertain_fields.map((f: unknown) => redactSensitiveIds(String(f))).filter(Boolean)
    : [];

  return {
    document_type: docType,
    document_category: docCategory,
    confidence,
    quality,
    issue_date: issueDate,
    expiry_date: expiryDate,
    issuing_authority: issuingAuthority,
    uncertain_fields: uncertainFields,
  };
}

/**
 * Matches a manually selected SupportedDocumentType against the service's requiredDocuments
 * checklist in services.json when the user overrides the AI classification.
 */
export function matchSupportedTypeToChecklist(
  docType: SupportedDocumentType,
  serviceId: string,
  expectedDocId?: string
): string | null {
  const service = getServiceById(serviceId);
  if (!service || docType === 'unknown') return null;

  const spec = getDocumentSpec(docType);
  const hints = spec.checklistHints || [];
  if (expectedDocId && hints.includes(expectedDocId)) {
    return expectedDocId;
  }

  for (const req of service.requiredDocuments) {
    if (hints.includes(req.id)) return req.id;
    const loweredType = docType.toLowerCase();
    if (req.keywords.some((kw) => loweredType.includes(kw.toLowerCase()))) {
      return req.id;
    }
  }
  return null;
}

/**
 * Validates a user-uploaded supporting document photo against the service's
 * requiredDocuments in services.json via server-side Gemini vision checks.
 * Flags blurry/unreadable images, mismatched document types, and remaining missing docs.
 */
export async function validateUploadedDocumentAgainstService(params: {
  file: Blob;
  serviceId: string;
  lang: LanguageCode;
  expectedDocId?: string;
  alreadyVerifiedDocIds?: string[];
}): Promise<DocumentValidationReport> {
  const { file, serviceId, lang, expectedDocId, alreadyVerifiedDocIds = [] } = params;
  const service = getServiceById(serviceId);
  if (!service) {
    throw new Error('Selected service does not exist in services.json.');
  }

  const { base64, mimeType } = await fileToBase64(file);

  const response = await fetch('/api/gemini/check-document', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      serviceId,
      imageBase64: base64,
      mimeType,
      lang,
      expectedDocId: expectedDocId || null,
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error || 'Document check failed.');
  }

  const result: DocumentQualityCheckResult = {
    isBlurryOrUnreadable: Boolean(data.isBlurryOrUnreadable),
    clarityAssessment: redactSensitiveIds(String(data.clarityAssessment || '')),
    detectedDocumentType: redactSensitiveIds(String(data.detectedDocumentType || '')),
    matchedRequiredDocId: typeof data.matchedRequiredDocId === 'string' ? data.matchedRequiredDocId : null,
    matchesRequirement: Boolean(data.matchesRequirement),
    mismatchReason: redactSensitiveIds(String(data.mismatchReason || '')),
    suggestions: Array.isArray(data.suggestions)
      ? data.suggestions.map((s: unknown) => redactSensitiveIds(String(s))).filter(Boolean)
      : [],
  };

  const verifiedSet = new Set(alreadyVerifiedDocIds);
  if (result.matchesRequirement && result.matchedRequiredDocId && !result.isBlurryOrUnreadable) {
    verifiedSet.add(result.matchedRequiredDocId);
  }

  const missingRequiredDocIds = service.requiredDocuments
    .map((docSpec) => docSpec.id)
    .filter((id) => !verifiedSet.has(id));

  return {
    result,
    missingRequiredDocIds,
    hasBlurryWarning: result.isBlurryOrUnreadable,
    hasMissingDocuments: missingRequiredDocIds.length > 0,
  };
}
