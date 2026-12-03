import {
  DocumentCategory,
  LanguageCode,
  LocalizedText,
  SupportedDocumentType,
} from '../types';

export interface SupportedDocumentSpec {
  type: SupportedDocumentType;
  category: DocumentCategory;
  labels: LocalizedText;
  /** Optional service ID in services.json if this document is one of the tracked certificates */
  relatedServiceId?: 'income_certificate' | 'caste_certificate' | 'domicile_certificate';
  /** Optional checklist IDs this document typically satisfies in services.json */
  checklistHints?: string[];
}

export const SUPPORTED_DOCUMENT_SPECS: SupportedDocumentSpec[] = [
  {
    type: 'Aadhaar card',
    category: 'identity_proof',
    labels: { en: 'Aadhaar card', hi: 'आधार कार्ड', mr: 'आधार कार्ड' },
    checklistHints: ['identity_proof', 'address_proof', 'maharashtra_stay_proof'],
  },
  {
    type: 'PAN card',
    category: 'identity_proof',
    labels: { en: 'PAN card', hi: 'पैन कार्ड', mr: 'पॅन कार्ड' },
    checklistHints: ['identity_proof'],
  },
  {
    type: 'Voter ID',
    category: 'identity_proof',
    labels: { en: 'Voter ID', hi: 'मतदाता पहचान पत्र', mr: 'मतदार ओळखपत्र' },
    checklistHints: ['identity_proof', 'address_proof', 'maharashtra_stay_proof'],
  },
  {
    type: 'Passport',
    category: 'identity_proof',
    labels: { en: 'Passport', hi: 'पासपोर्ट', mr: 'पासपोर्ट' },
    checklistHints: ['identity_proof', 'address_proof'],
  },
  {
    type: 'Driving licence',
    category: 'identity_proof',
    labels: { en: 'Driving licence', hi: 'ड्राइविंग लाइसेंस', mr: 'वाहन चालक परवाना' },
    checklistHints: ['identity_proof', 'address_proof'],
  },
  {
    type: 'Ration card',
    category: 'address_proof',
    labels: { en: 'Ration card', hi: 'राशन कार्ड', mr: 'रेशन कार्ड' },
    checklistHints: ['identity_proof', 'address_proof', 'maharashtra_stay_proof'],
  },
  {
    type: 'Electricity bill',
    category: 'address_proof',
    labels: { en: 'Electricity bill', hi: 'बिजली बिल', mr: 'वीज बिल' },
    checklistHints: ['address_proof', 'maharashtra_stay_proof'],
  },
  {
    type: 'Water bill',
    category: 'address_proof',
    labels: { en: 'Water bill', hi: 'पानी बिल', mr: 'पाणीपट्टी बिल' },
    checklistHints: ['address_proof', 'maharashtra_stay_proof'],
  },
  {
    type: 'Telephone or mobile bill',
    category: 'address_proof',
    labels: { en: 'Telephone or mobile bill', hi: 'टेलीफोन या मोबाइल बिल', mr: 'टेलिफोन किंवा मोबाईल बिल' },
    checklistHints: ['address_proof'],
  },
  {
    type: 'Rent agreement',
    category: 'address_proof',
    labels: { en: 'Rent agreement', hi: 'किराया अनुबंध (रेंट एग्रीमेंट)', mr: 'भाडेकरार (रेंट अ‍ॅग्रीमेंट)' },
    checklistHints: ['address_proof', 'maharashtra_stay_proof'],
  },
  {
    type: 'Bank passbook',
    category: 'address_proof',
    labels: { en: 'Bank passbook', hi: 'बैंक पासबुक', mr: 'बँक पासबुक' },
    checklistHints: ['address_proof', 'income_proof'],
  },
  {
    type: 'Salary slip',
    category: 'income_proof',
    labels: { en: 'Salary slip', hi: 'वेतन पर्ची (सैलरी स्लिप)', mr: 'पगार पावती (सॅलरी स्लिप)' },
    checklistHints: ['income_proof'],
  },
  {
    type: 'Form 16',
    category: 'income_proof',
    labels: { en: 'Form 16', hi: 'फॉर्म 16', mr: 'फॉर्म १६' },
    checklistHints: ['income_proof'],
  },
  {
    type: 'Income tax return',
    category: 'income_proof',
    labels: { en: 'Income tax return', hi: 'आयकर रिटर्न (ITR)', mr: 'आयकर विवरणपत्र (ITR)' },
    checklistHints: ['income_proof'],
  },
  {
    type: 'Talathi income report',
    category: 'income_proof',
    labels: { en: 'Talathi income report', hi: 'तलाठी आय रिपोर्ट', mr: 'तलाठी उत्पन्न अहवाल' },
    checklistHints: ['income_proof'],
  },
  {
    type: 'Self-declaration or affidavit',
    category: 'declaration',
    labels: { en: 'Self-declaration or affidavit', hi: 'स्व-घोषणा पत्र या शपथ पत्र', mr: 'स्वयंघोषणापत्र किंवा प्रतिज्ञापत्र' },
    checklistHints: ['self_declaration', 'family_tree_affidavit'],
  },
  {
    type: 'School leaving certificate',
    category: 'certificate',
    labels: { en: 'School leaving certificate', hi: 'स्कूल छोड़ने का प्रमाण पत्र', mr: 'शाळा सोडल्याचा दाखला' },
    checklistHints: ['caste_evidence', 'age_proof', 'maharashtra_stay_proof'],
  },
  {
    type: 'Birth certificate',
    category: 'certificate',
    labels: { en: 'Birth certificate', hi: 'जन्म प्रमाण पत्र', mr: 'जन्म दाखला' },
    checklistHints: ['age_proof', 'caste_evidence'],
  },
  {
    type: 'Death certificate',
    category: 'certificate',
    labels: { en: 'Death certificate', hi: 'मृत्यु प्रमाण पत्र', mr: 'मृत्यू दाखला' },
    checklistHints: ['caste_evidence', 'family_tree_affidavit'],
  },
  {
    type: 'Marriage certificate',
    category: 'certificate',
    labels: { en: 'Marriage certificate', hi: 'विवाह प्रमाण पत्र', mr: 'विवाह प्रमाणपत्र' },
    checklistHints: ['address_proof', 'caste_evidence'],
  },
  {
    type: 'Income certificate',
    category: 'certificate',
    labels: { en: 'Income certificate', hi: 'आय प्रमाण पत्र', mr: 'उत्पन्न प्रमाणपत्र' },
    relatedServiceId: 'income_certificate',
    checklistHints: ['income_proof'],
  },
  {
    type: 'Caste certificate',
    category: 'certificate',
    labels: { en: 'Caste certificate', hi: 'जाति प्रमाण पत्र', mr: 'जात प्रमाणपत्र' },
    relatedServiceId: 'caste_certificate',
    checklistHints: ['caste_evidence'],
  },
  {
    type: 'Caste validity certificate',
    category: 'certificate',
    labels: { en: 'Caste validity certificate', hi: 'जाति वैधता प्रमाण पत्र', mr: 'जात वैधता प्रमाणपत्र' },
    relatedServiceId: 'caste_certificate',
    checklistHints: ['caste_evidence'],
  },
  {
    type: 'Domicile certificate',
    category: 'certificate',
    labels: { en: 'Domicile certificate', hi: 'अधिवास (निवास) प्रमाण पत्र', mr: 'अधिवास प्रमाणपत्र' },
    relatedServiceId: 'domicile_certificate',
    checklistHints: ['maharashtra_stay_proof'],
  },
  {
    type: 'Family tree (Vanshavali)',
    category: 'declaration',
    labels: { en: 'Family tree (Vanshavali)', hi: 'वंशावली (फैमिली ट्री)', mr: 'वंशावळ (कौटुंबिक वृक्ष)' },
    checklistHints: ['family_tree_affidavit'],
  },
  {
    type: '7/12 land extract',
    category: 'land_record',
    labels: { en: '7/12 land extract', hi: '7/12 भूमि उतारा', mr: '७/१२ उतारा' },
    checklistHints: ['caste_evidence', 'income_proof'],
  },
  {
    type: '8A extract',
    category: 'land_record',
    labels: { en: '8A extract', hi: '8A उतारा', mr: '८अ उतारा' },
    checklistHints: ['caste_evidence', 'income_proof'],
  },
  {
    type: 'Passport-size photo',
    category: 'photo',
    labels: { en: 'Passport-size photo', hi: 'पासपोर्ट आकार का फोटो', mr: 'पासपोर्ट आकाराचा फोटो' },
  },
  {
    type: 'Application receipt or acknowledgement',
    category: 'application_receipt',
    labels: { en: 'Application receipt or acknowledgement', hi: 'आवेदन रसीद या पावती', mr: 'अर्ज पावती किंवा पोचपावती' },
  },
  {
    type: 'Rejection letter or notice',
    category: 'rejection_letter',
    labels: { en: 'Rejection letter or notice', hi: 'अस्वीकृति पत्र या नोटिस', mr: 'नाकार पत्र किंवा नोटीस' },
  },
  {
    type: 'unknown',
    category: 'other',
    labels: { en: 'unknown', hi: 'अज्ञात (unknown)', mr: 'अज्ञात (unknown)' },
  },
];

export const SUPPORTED_DOCUMENT_TYPES: SupportedDocumentType[] = SUPPORTED_DOCUMENT_SPECS.map(
  (s) => s.type
);

export const DOCUMENT_CATEGORIES: DocumentCategory[] = [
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
];

export function getDocumentSpec(docType: SupportedDocumentType): SupportedDocumentSpec {
  return (
    SUPPORTED_DOCUMENT_SPECS.find((s) => s.type === docType) ||
    SUPPORTED_DOCUMENT_SPECS[SUPPORTED_DOCUMENT_SPECS.length - 1]
  );
}

export function getDocumentTypeLabel(docType: SupportedDocumentType, lang: LanguageCode): string {
  const spec = getDocumentSpec(docType);
  return spec.labels[lang] || spec.labels.en;
}
