import express from 'express';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const servicesPath = path.resolve(__dirname, 'src/data/services.json');
const servicesCatalog = JSON.parse(fs.readFileSync(servicesPath, 'utf-8'));

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';

const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const SUPPORTED_DOCUMENT_TYPES = [
  'Aadhaar card',
  'PAN card',
  'Voter ID',
  'Passport',
  'Driving licence',
  'Ration card',
  'Electricity bill',
  'Water bill',
  'Telephone or mobile bill',
  'Rent agreement',
  'Bank passbook',
  'Salary slip',
  'Form 16',
  'Income tax return',
  'Talathi income report',
  'Self-declaration or affidavit',
  'School leaving certificate',
  'Birth certificate',
  'Death certificate',
  'Marriage certificate',
  'Income certificate',
  'Caste certificate',
  'Caste validity certificate',
  'Domicile certificate',
  'Family tree (Vanshavali)',
  '7/12 land extract',
  '8A extract',
  'Passport-size photo',
  'Application receipt or acknowledgement',
  'Rejection letter or notice',
  'unknown',
] as const;

const ALLOWED_DOCUMENT_TYPES = new Set<string>(SUPPORTED_DOCUMENT_TYPES);
const ALLOWED_DOCUMENT_CATEGORIES = new Set<string>([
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
const ALLOWED_CONFIDENCES = new Set<string>(['low', 'medium', 'high']);
const ALLOWED_QUALITIES = new Set<string>(['ok', 'blurry', 'cropped', 'too_dark', 'partial']);

function redactSensitiveIds(input: unknown): string {
  if (typeof input !== 'string') return '';
  const grouped16 = /\b\d{4}[\s\-]?\d{4}[\s\-]?\d{4}[\s\-]?\d{4}\b/g;
  const grouped12 = /\b\d{4}[\s\-]?\d{4}[\s\-]?\d{4}\b/g;
  return input.replace(grouped16, '[REDACTED-ID]').replace(grouped12, '[REDACTED-ID]');
}

function parseIsoDate(isoDate: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) {
    const now = new Date();
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  }
  return new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
}

function addDaysIso(isoDate: string, days: number): string {
  const dt = parseIsoDate(isoDate);
  dt.setUTCDate(dt.getUTCDate() + days);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function diffDaysIso(fromIso: string, toIso: string): number {
  return Math.round((parseIsoDate(toIso).getTime() - parseIsoDate(fromIso).getTime()) / (1000 * 60 * 60 * 24));
}

function formatFullDate(isoDate: string): string {
  const dt = parseIsoDate(isoDate);
  const day = String(dt.getUTCDate()).padStart(2, '0');
  const mon = MONTHS_SHORT[dt.getUTCMonth()];
  return `${day} ${mon} ${dt.getUTCFullYear()}`;
}

function getGenAIClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getServiceFromCatalog(serviceId: string) {
  return servicesCatalog.services.find((s: { id: string }) => s.id === serviceId) || null;
}

function languageName(lang: string): string {
  if (lang === 'hi') return 'Hindi (Devanagari script)';
  if (lang === 'mr') return 'Marathi (Devanagari script)';
  return 'English';
}

function mapGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('GEMINI_API_KEY')) {
    return { status: 500, message: 'Server Gemini API key is not configured. Check Settings > Secrets.' };
  }
  if (raw.includes('PERMISSION_DENIED') || raw.includes('API_KEY_INVALID') || raw.includes('403')) {
    return { status: 403, message: 'Gemini API key permission denied or invalid. Verify in Settings > Secrets.' };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return { status: 429, message: 'Gemini API quota temporarily exceeded. Please try again shortly.' };
  }
  return { status: 500, message: 'Unable to process request with Gemini right now.' };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // 0. Smart Document Identification (Unified across Scan Receipt, Renewals, Rejection Help)
  app.post('/api/gemini/identify-document', async (req, res) => {
    try {
      const { imageBase64, mimeType } = req.body ?? {};
      if (typeof imageBase64 !== 'string' || !imageBase64.trim() || !ALLOWED_IMAGE_MIMES.has(mimeType)) {
        return res.status(400).json({ error: 'Valid JPEG, PNG, or WebP image data is required.' });
      }
      if (imageBase64.length > 8_000_000) {
        return res.status(400).json({ error: 'Image size exceeds limit.' });
      }

      const ai = getGenAIClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: {
          parts: [
            {
              inlineData: {
                mimeType,
                data: imageBase64,
              },
            },
            {
              text:
                `Identify this Indian/Maharashtra government or supporting document image and return strict JSON.\n` +
                `Allowed document_type values (choose exact string, or "unknown" if unsure): ${JSON.stringify(SUPPORTED_DOCUMENT_TYPES)}.\n` +
                `Allowed document_category values: ["identity_proof", "address_proof", "income_proof", "declaration", "certificate", "application_receipt", "rejection_letter", "land_record", "photo", "other"].\n` +
                `Allowed confidence values: ["low", "medium", "high"].\n` +
                `Allowed quality values: ["ok", "blurry", "cropped", "too_dark", "partial"].\n` +
                `Rules:\n` +
                `1. NEVER guess. If the document is unclear, unrelated, or ambiguous, set document_type to "unknown" and confidence to "low".\n` +
                `2. Format issue_date and expiry_date strictly as ISO YYYY-MM-DD if clearly printed, otherwise empty string "".\n` +
                `3. Set issuing_authority to the office/authority name if clearly printed (e.g. "Tehsildar Haveli, Pune", "MSEDCL"), else empty string "".\n` +
                `4. List any uncertain or unreadable field names in uncertain_fields (e.g. ["issue_date", "issuing_authority"]).\n` +
                `5. CRITICAL PRIVACY RULE: NEVER extract, transcribe, or repeat any Aadhaar number, 12-digit number, PAN, Voter ID, Driving Licence, or personal ID number anywhere in the response.`,
            },
          ],
        },
        config: {
          systemInstruction:
            'You classify Indian/Maharashtra citizen documents and assess image quality conservatively. Never guess when unsure (return "unknown"). Never extract Aadhaar, PAN, or any 12-digit or personal ID numbers.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              document_type: {
                type: Type.STRING,
                description: 'Exact match from allowed supported types list or "unknown"',
              },
              document_category: {
                type: Type.STRING,
                description: 'One of identity_proof, address_proof, income_proof, declaration, certificate, application_receipt, rejection_letter, land_record, photo, other',
              },
              confidence: {
                type: Type.STRING,
                description: 'low, medium, or high',
              },
              quality: {
                type: Type.STRING,
                description: 'ok, blurry, cropped, too_dark, or partial',
              },
              issue_date: {
                type: Type.STRING,
                description: 'ISO YYYY-MM-DD or empty string if absent/uncertain',
              },
              expiry_date: {
                type: Type.STRING,
                description: 'ISO YYYY-MM-DD or empty string if absent/uncertain',
              },
              issuing_authority: {
                type: Type.STRING,
                description: 'Issuing authority/office name or empty string if absent/uncertain',
              },
              uncertain_fields: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: [
              'document_type',
              'document_category',
              'confidence',
              'quality',
              'issue_date',
              'expiry_date',
              'issuing_authority',
              'uncertain_fields',
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      const docType = ALLOWED_DOCUMENT_TYPES.has(parsed.document_type) ? parsed.document_type : 'unknown';
      const docCategory = ALLOWED_DOCUMENT_CATEGORIES.has(parsed.document_category)
        ? parsed.document_category
        : 'other';
      const confidence = ALLOWED_CONFIDENCES.has(parsed.confidence) ? parsed.confidence : 'low';
      const quality = ALLOWED_QUALITIES.has(parsed.quality) ? parsed.quality : 'partial';

      const cleanIssue =
        typeof parsed.issue_date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.issue_date.trim())
          ? parsed.issue_date.trim()
          : null;
      const cleanExpiry =
        typeof parsed.expiry_date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.expiry_date.trim())
          ? parsed.expiry_date.trim()
          : null;
      const rawAuthority = redactSensitiveIds(
        typeof parsed.issuing_authority === 'string' ? parsed.issuing_authority.trim() : ''
      );
      const issuingAuthority =
        rawAuthority && rawAuthority.toLowerCase() !== 'null' && rawAuthority.toLowerCase() !== 'unknown'
          ? rawAuthority
          : null;

      const uncertainFields = Array.isArray(parsed.uncertain_fields)
        ? parsed.uncertain_fields
            .map((f: unknown) => redactSensitiveIds(String(f).trim()))
            .filter(Boolean)
        : [];

      return res.json({
        document_type: docType,
        document_category: docCategory,
        confidence,
        quality,
        issue_date: cleanIssue,
        expiry_date: cleanExpiry,
        issuing_authority: issuingAuthority,
        uncertain_fields: uncertainFields,
      });
    } catch (err) {
      const mapped = mapGeminiError(err);
      return res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // 1. Receipt / Certificate OCR Extraction (Structured JSON)
  app.post('/api/gemini/extract-receipt', async (req, res) => {
    try {
      const { imageBase64, mimeType } = req.body ?? {};
      if (typeof imageBase64 !== 'string' || !imageBase64.trim() || !ALLOWED_IMAGE_MIMES.has(mimeType)) {
        return res.status(400).json({ error: 'Valid JPEG, PNG, or WebP image data is required.' });
      }
      if (imageBase64.length > 8_000_000) {
        return res.status(400).json({ error: 'Image size exceeds limit.' });
      }

      const ai = getGenAIClient();
      const serviceSummary = servicesCatalog.services.map((s: { id: string; aliases: string[]; name: { en: string } }) => ({
        id: s.id,
        name: s.name.en,
        aliases: s.aliases,
      }));

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: {
          parts: [
            {
              inlineData: {
                mimeType,
                data: imageBase64,
              },
            },
            {
              text:
                `Extract details from this Maharashtra government service receipt or certificate.\n` +
                `Known services catalog: ${JSON.stringify(serviceSummary)}.\n` +
                `Match serviceId strictly to one of ["income_certificate", "caste_certificate", "domicile_certificate"] or null if none matches.\n` +
                `Return all dates strictly in YYYY-MM-DD format if visible, or empty string if unreadable.\n` +
                `CRITICAL PRIVACY RULE: NEVER extract, transcribe, or repeat any Aadhaar number, 12-digit number, PAN, or personal identity card number.`,
            },
          ],
        },
        config: {
          systemInstruction:
            'You extract structured metadata from Maharashtra citizen service receipts and certificates. Never extract Aadhaar or 12-digit numbers. Never perform deadline calculations.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              documentKind: {
                type: Type.STRING,
                description: 'One of: receipt, certificate, unknown',
              },
              serviceId: {
                type: Type.STRING,
                description: 'Matched service ID (income_certificate, caste_certificate, domicile_certificate) or empty string',
              },
              detectedServiceLabel: {
                type: Type.STRING,
                description: 'Service name printed on the document',
              },
              applicationNumber: {
                type: Type.STRING,
                description: 'Application or Certificate reference number (not Aadhaar/ID)',
              },
              applicantName: {
                type: Type.STRING,
                description: 'Applicant name printed on receipt',
              },
              officeName: {
                type: Type.STRING,
                description: 'Issuing or receiving office (e.g. Tehsil Office Haveli, Pune)',
              },
              applicationDate: {
                type: Type.STRING,
                description: 'Application or receipt date in YYYY-MM-DD or empty string',
              },
              certificateIssueDate: {
                type: Type.STRING,
                description: 'Certificate issue date in YYYY-MM-DD if this is an issued certificate, else empty string',
              },
              certificateExpiryDate: {
                type: Type.STRING,
                description: 'Printed validity/expiry date in YYYY-MM-DD if shown, else empty string',
              },
              confidenceNote: {
                type: Type.STRING,
                description: 'Short note on readability or missing fields',
              },
            },
            required: [
              'documentKind',
              'serviceId',
              'detectedServiceLabel',
              'applicationNumber',
              'applicantName',
              'officeName',
              'applicationDate',
              'certificateIssueDate',
              'certificateExpiryDate',
              'confidenceNote',
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      const allowedServices = new Set(['income_certificate', 'caste_certificate', 'domicile_certificate']);

      return res.json({
        documentKind:
          parsed.documentKind === 'certificate' || parsed.documentKind === 'receipt'
            ? parsed.documentKind
            : 'unknown',
        serviceId: allowedServices.has(parsed.serviceId) ? parsed.serviceId : null,
        detectedServiceLabel: redactSensitiveIds(parsed.detectedServiceLabel || ''),
        applicationNumber: redactSensitiveIds(parsed.applicationNumber || ''),
        applicantName: redactSensitiveIds(parsed.applicantName || ''),
        officeName: redactSensitiveIds(parsed.officeName || ''),
        applicationDate: /^\d{4}-\d{2}-\d{2}$/.test(parsed.applicationDate || '') ? parsed.applicationDate : '',
        certificateIssueDate: /^\d{4}-\d{2}-\d{2}$/.test(parsed.certificateIssueDate || '')
          ? parsed.certificateIssueDate
          : '',
        certificateExpiryDate: /^\d{4}-\d{2}-\d{2}$/.test(parsed.certificateExpiryDate || '')
          ? parsed.certificateExpiryDate
          : '',
        confidenceNote: redactSensitiveIds(parsed.confidenceNote || ''),
      });
    } catch (err) {
      const mapped = mapGeminiError(err);
      return res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // 2. Overdue Case First-Appeal Letter Draft (strictly grounded in case facts + services.json)
  app.post('/api/gemini/draft-appeal', async (req, res) => {
    try {
      const { caseData, lang = 'en', effectiveTodayIso } = req.body ?? {};
      if (!caseData || typeof caseData.serviceId !== 'string') {
        return res.status(400).json({ error: 'Valid case data is required.' });
      }

      const svc = getServiceFromCatalog(caseData.serviceId);
      if (!svc) {
        return res.status(400).json({ error: 'Service not found in services.json.' });
      }

      // Compute all date math strictly in plain code
      const appDate = /^\d{4}-\d{2}-\d{2}$/.test(caseData.applicationDate || '')
        ? caseData.applicationDate
        : new Date().toISOString().slice(0, 10);
      const todayIso = /^\d{4}-\d{2}-\d{2}$/.test(effectiveTodayIso || '')
        ? effectiveTodayIso
        : new Date().toISOString().slice(0, 10);

      const deadlineDays = typeof svc.deadlineDays === 'number' ? svc.deadlineDays : null;
      const dueDateIso = deadlineDays ? addDaysIso(appDate, deadlineDays) : null;
      const overdueDays = dueDateIso ? Math.max(0, diffDaysIso(dueDateIso, todayIso)) : 0;

      const langKey = lang === 'hi' || lang === 'mr' ? lang : 'en';
      const authorityName =
        svc.firstAppellateAuthority?.[langKey] ||
        svc.firstAppellateAuthority?.en ||
        'Verify at the official portal';
      const designatedOfficer =
        svc.designatedOfficer?.[langKey] || svc.designatedOfficer?.en || 'Verify at the official portal';
      const serviceName = svc.name?.[langKey] || svc.name?.en || caseData.serviceId;
      const actName = servicesCatalog.actName?.[langKey] || servicesCatalog.actName?.en;

      const sanitizedFacts = {
        actName,
        serviceName,
        applicationNumber: redactSensitiveIds(String(caseData.applicationNumber || '')),
        applicantName: redactSensitiveIds(String(caseData.applicantName || '')),
        officeName: redactSensitiveIds(String(caseData.officeName || '')),
        applicationDateFormatted: formatFullDate(appDate),
        notifiedTimelineDays: deadlineDays ?? 'Verify at the official portal',
        statutoryDueDateFormatted: dueDateIso ? formatFullDate(dueDateIso) : 'Verify at the official portal',
        overdueDaysCount: overdueDays,
        designatedOfficer,
        firstAppellateAuthority: authorityName,
        portalUrl: svc.portalUrl || 'Verify at the official portal',
        todayFormatted: formatFullDate(todayIso),
      };

      const ai = getGenAIClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents:
          `Draft a polite, formal First Appeal letter in ${languageName(langKey)} under "${actName}" using ONLY the verified facts below.\n` +
          `Facts JSON: ${JSON.stringify(sanitizedFacts)}\n` +
          `Rules:\n` +
          `1. Use ONLY the exact numbers, dates, authorities, and portal from Facts JSON. Never invent section numbers, phone numbers, fees, or dates.\n` +
          `2. Never include or ask for 12-digit Aadhaar numbers.\n` +
          `3. Include a clear placeholder line if the citizen needs to fill in their postal address or contact number.`,
        config: {
          systemInstruction:
            'You draft citizen First Appeal letters strictly from provided JSON facts. Do not invent legal citations or facts. Do not perform date math.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              subject: { type: Type.STRING },
              letterBody: { type: Type.STRING },
            },
            required: ['subject', 'letterBody'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      return res.json({
        subject: redactSensitiveIds(parsed.subject || ''),
        letterBody: redactSensitiveIds(parsed.letterBody || ''),
        authorityAddressed: authorityName,
        portalUrl: svc.portalUrl || null,
      });
    } catch (err) {
      const mapped = mapGeminiError(err);
      return res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // 3. Rejection Letter Reader
  app.post('/api/gemini/analyze-rejection', async (req, res) => {
    try {
      const { serviceId, rejectionText, imageBase64, mimeType, lang = 'en' } = req.body ?? {};
      const svc = getServiceFromCatalog(typeof serviceId === 'string' ? serviceId : 'income_certificate');
      if (!svc) {
        return res.status(400).json({ error: 'Valid service selection is required.' });
      }

      const cleanedText = redactSensitiveIds(typeof rejectionText === 'string' ? rejectionText.trim() : '');
      const hasImage = typeof imageBase64 === 'string' && imageBase64.length > 0 && ALLOWED_IMAGE_MIMES.has(mimeType);

      if (!cleanedText && !hasImage) {
        return res.status(400).json({ error: 'Provide either a rejection photo or pasted rejection text.' });
      }
      if (hasImage && imageBase64.length > 8_000_000) {
        return res.status(400).json({ error: 'Image size exceeds limit.' });
      }

      const langKey = lang === 'hi' || lang === 'mr' ? lang : 'en';
      const requiredDocs = svc.requiredDocuments.map((d: { id: string; name: Record<string, string> }) => ({
        id: d.id,
        name: d.name[langKey] || d.name.en,
      }));

      const parts: Array<{ inlineData?: { mimeType: string; data: string }; text?: string }> = [];
      if (hasImage) {
        parts.push({ inlineData: { mimeType, data: imageBase64 } });
      }
      parts.push({
        text:
          `Analyze this Maharashtra government service rejection notice for "${svc.name[langKey] || svc.name.en}".\n` +
          `Official required documents from services.json: ${JSON.stringify(requiredDocs)}.\n` +
          (cleanedText ? `User-pasted rejection notice text: "${cleanedText}"\n` : '') +
          `Respond strictly in ${languageName(langKey)}.\n` +
          `1. Explain the rejection reason in plain, everyday citizen language.\n` +
          `2. Assess whether the rejection looks aligned with the official required documents ("likely_valid"), questionable/vague/potentially wrongful ("questionable"), or needs office verification ("unclear").\n` +
          `3. List specific actionable steps to fix the issue or prepare a First Appeal.\n` +
          `CRITICAL: Never extract or repeat Aadhaar or 12-digit ID numbers.`,
      });

      const ai = getGenAIClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: { parts },
        config: {
          systemInstruction:
            'You help Maharashtra citizens understand service rejection notices in plain language using only the provided services.json checklist. Never give binding legal advice and never output Aadhaar or 12-digit numbers.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              plainLanguageReason: { type: Type.STRING },
              extractedReasonSummary: { type: Type.STRING },
              looksValidAssessment: {
                type: Type.STRING,
                description: 'One of: likely_valid, questionable, unclear',
              },
              validityExplanation: { type: Type.STRING },
              nextStepsToFix: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              missingOrReferencedDocuments: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: [
              'plainLanguageReason',
              'extractedReasonSummary',
              'looksValidAssessment',
              'validityExplanation',
              'nextStepsToFix',
              'missingOrReferencedDocuments',
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      const validAssessments = new Set(['likely_valid', 'questionable', 'unclear']);

      return res.json({
        plainLanguageReason: redactSensitiveIds(parsed.plainLanguageReason || ''),
        extractedReasonSummary: redactSensitiveIds(parsed.extractedReasonSummary || ''),
        looksValidAssessment: validAssessments.has(parsed.looksValidAssessment)
          ? parsed.looksValidAssessment
          : 'unclear',
        validityExplanation: redactSensitiveIds(parsed.validityExplanation || ''),
        nextStepsToFix: Array.isArray(parsed.nextStepsToFix)
          ? parsed.nextStepsToFix.map((s: unknown) => redactSensitiveIds(String(s))).filter(Boolean)
          : [],
        missingOrReferencedDocuments: Array.isArray(parsed.missingOrReferencedDocuments)
          ? parsed.missingOrReferencedDocuments.map((s: unknown) => redactSensitiveIds(String(s))).filter(Boolean)
          : [],
      });
    } catch (err) {
      const mapped = mapGeminiError(err);
      return res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // 4. Renewal Assistant Supporting Document Quality & Checklist Validator
  app.post('/api/gemini/check-document', async (req, res) => {
    try {
      const { serviceId, imageBase64, mimeType, lang = 'en', expectedDocId } = req.body ?? {};
      const svc = getServiceFromCatalog(typeof serviceId === 'string' ? serviceId : 'income_certificate');
      if (!svc) {
        return res.status(400).json({ error: 'Valid service selection is required.' });
      }
      if (typeof imageBase64 !== 'string' || !imageBase64.trim() || !ALLOWED_IMAGE_MIMES.has(mimeType)) {
        return res.status(400).json({ error: 'Valid JPEG, PNG, or WebP document image is required.' });
      }
      if (imageBase64.length > 8_000_000) {
        return res.status(400).json({ error: 'Image size exceeds limit.' });
      }

      const langKey = lang === 'hi' || lang === 'mr' ? lang : 'en';
      const checklist = svc.requiredDocuments.map((d: { id: string; name: Record<string, string> }) => ({
        id: d.id,
        name: d.name[langKey] || d.name.en,
      }));

      const ai = getGenAIClient();
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: {
          parts: [
            { inlineData: { mimeType, data: imageBase64 } },
            {
              text:
                `Inspect this uploaded supporting document image for "${svc.name[langKey] || svc.name.en}".\n` +
                `Official required checklist from services.json: ${JSON.stringify(checklist)}.\n` +
                `Supported document types include: ${JSON.stringify(SUPPORTED_DOCUMENT_TYPES)}.\n` +
                (expectedDocId ? `The user selected checklist item: "${expectedDocId}".\n` : '') +
                `Respond in ${languageName(langKey)}.\n` +
                `Evaluate:\n` +
                `1. Is the image blurry, dark, cropped, or unreadable? Set isBlurryOrUnreadable true if text/stamps/details cannot be read clearly.\n` +
                `2. What type of document does this appear to be (from supported types, or "unknown" if unclear)?\n` +
                `3. Does it match one of the required checklist items (and if expectedDocId was given, does it match that item)? Set matchedRequiredDocId to the matching checklist id or empty string.\n` +
                `4. Provide clear, helpful suggestions.\n` +
                `CRITICAL: NEVER extract or repeat Aadhaar or 12-digit ID numbers.`,
            },
          ],
        },
        config: {
          systemInstruction:
            'You check uploaded supporting document photos for clarity/blurriness and match against services.json required documents. Never extract Aadhaar or 12-digit numbers.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              isBlurryOrUnreadable: { type: Type.BOOLEAN },
              clarityAssessment: { type: Type.STRING },
              detectedDocumentType: { type: Type.STRING },
              matchedRequiredDocId: { type: Type.STRING },
              matchesRequirement: { type: Type.BOOLEAN },
              mismatchReason: { type: Type.STRING },
              suggestions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: [
              'isBlurryOrUnreadable',
              'clarityAssessment',
              'detectedDocumentType',
              'matchedRequiredDocId',
              'matchesRequirement',
              'mismatchReason',
              'suggestions',
            ],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      const validIds = new Set(svc.requiredDocuments.map((d: { id: string }) => d.id));
      const matchedId = validIds.has(parsed.matchedRequiredDocId) ? parsed.matchedRequiredDocId : null;

      return res.json({
        isBlurryOrUnreadable: Boolean(parsed.isBlurryOrUnreadable),
        clarityAssessment: redactSensitiveIds(parsed.clarityAssessment || ''),
        detectedDocumentType: redactSensitiveIds(parsed.detectedDocumentType || ''),
        matchedRequiredDocId: matchedId,
        matchesRequirement: Boolean(parsed.matchesRequirement && matchedId && !parsed.isBlurryOrUnreadable),
        mismatchReason: redactSensitiveIds(parsed.mismatchReason || ''),
        suggestions: Array.isArray(parsed.suggestions)
          ? parsed.suggestions.map((s: unknown) => redactSensitiveIds(String(s))).filter(Boolean)
          : [],
      });
    } catch (err) {
      const mapped = mapGeminiError(err);
      return res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // Vite dev middleware or static dist serving
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Haq Track server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Haq Track server:', err);
  process.exit(1);
});
