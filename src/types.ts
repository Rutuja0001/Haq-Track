export type LanguageCode = 'en' | 'hi' | 'mr';

export interface LocalizedText {
  en: string;
  hi: string;
  mr: string;
}

export interface RequiredDocumentSpec {
  id: string;
  name: LocalizedText;
  keywords: string[];
}

export interface ServiceDefinition {
  id: string;
  aliases: string[];
  name: LocalizedText;
  department: LocalizedText;
  deadlineDays: number | null;
  designatedOfficer: LocalizedText | null;
  firstAppellateAuthority: LocalizedText | null;
  secondAppellateAuthority: LocalizedText | null;
  validityDays: number | null;
  validityLabel: LocalizedText | null;
  feeInr: number | null;
  portalUrl: string | null;
  requiredDocuments: RequiredDocumentSpec[];
}

export interface ServicesCatalog {
  actName: LocalizedText;
  portal: {
    name: string;
    url: string;
  };
  services: ServiceDefinition[];
}

export interface HaqCase {
  id: string;
  userId: string;
  serviceId: string;
  applicationNumber: string;
  applicantName: string;
  officeName: string;
  applicationDate: string; // YYYY-MM-DD
  caseKind: 'application' | 'certificate';
  status: 'active' | 'issued' | 'rejected' | 'appealed';
  certificateIssueDate?: string | null;
  certificateExpiryDate?: string | null;
  notes?: string;
  isDemo?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ExtractedReceiptResult {
  documentKind: 'receipt' | 'certificate' | 'unknown';
  serviceId: string | null;
  detectedServiceLabel: string;
  applicationNumber: string;
  applicantName: string;
  officeName: string;
  applicationDate: string; // YYYY-MM-DD or ''
  certificateIssueDate: string; // YYYY-MM-DD or ''
  certificateExpiryDate: string; // YYYY-MM-DD or ''
  confidenceNote: string;
}

export interface AppealDraftResult {
  subject: string;
  letterBody: string;
  authorityAddressed: string;
  portalUrl: string | null;
}

export interface RejectionAnalysisResult {
  plainLanguageReason: string;
  extractedReasonSummary: string;
  looksValidAssessment: 'likely_valid' | 'questionable' | 'unclear';
  validityExplanation: string;
  nextStepsToFix: string[];
  missingOrReferencedDocuments: string[];
}

export interface DocumentQualityCheckResult {
  isBlurryOrUnreadable: boolean;
  clarityAssessment: string;
  detectedDocumentType: string;
  matchedRequiredDocId: string | null;
  matchesRequirement: boolean;
  mismatchReason: string;
  suggestions: string[];
}

export type SupportedDocumentType =
  | 'Aadhaar card'
  | 'PAN card'
  | 'Voter ID'
  | 'Passport'
  | 'Driving licence'
  | 'Ration card'
  | 'Electricity bill'
  | 'Water bill'
  | 'Telephone or mobile bill'
  | 'Rent agreement'
  | 'Bank passbook'
  | 'Salary slip'
  | 'Form 16'
  | 'Income tax return'
  | 'Talathi income report'
  | 'Self-declaration or affidavit'
  | 'School leaving certificate'
  | 'Birth certificate'
  | 'Death certificate'
  | 'Marriage certificate'
  | 'Income certificate'
  | 'Caste certificate'
  | 'Caste validity certificate'
  | 'Domicile certificate'
  | 'Family tree (Vanshavali)'
  | '7/12 land extract'
  | '8A extract'
  | 'Passport-size photo'
  | 'Application receipt or acknowledgement'
  | 'Rejection letter or notice'
  | 'unknown';

export type DocumentCategory =
  | 'identity_proof'
  | 'address_proof'
  | 'income_proof'
  | 'declaration'
  | 'certificate'
  | 'application_receipt'
  | 'rejection_letter'
  | 'land_record'
  | 'photo'
  | 'other';

export type DocumentConfidence = 'low' | 'medium' | 'high';

export type DocumentQuality = 'ok' | 'blurry' | 'cropped' | 'too_dark' | 'partial';

export interface DocumentIdentificationResult {
  document_type: SupportedDocumentType;
  document_category: DocumentCategory;
  confidence: DocumentConfidence;
  quality: DocumentQuality;
  issue_date: string | null;
  expiry_date: string | null;
  issuing_authority: string | null;
  uncertain_fields: string[];
}

export interface RoutedDocumentPayload {
  blob: Blob;
  previewUrl: string;
  identification: DocumentIdentificationResult;
  nonce: number;
}

