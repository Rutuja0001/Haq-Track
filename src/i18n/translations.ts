import { LanguageCode } from '../types';

export interface TranslationDictionary {
  appName: string;
  appSubtitle: string;
  legalDisclaimer: string;
  verifyPortal: string;
  demoBadge: string;
  simulatedBadge: string;
  localSessionBadge: string;
  cloudSyncedBadge: string;
  languageLabel: string;
  navCases: string;
  navAdd: string;
  navInbox: string;
  navRejection: string;
  navRenewal: string;
  navDashboard: string;
  signInGoogle: string;
  signOut: string;
  guestModeNotice: string;
  signedInAs: string;
  syncLocalPrompt: string;
  syncNow: string;
  fastForwardTitle: string;
  effectiveDateLabel: string;
  plusOneDay: string;
  plusSevenDays: string;
  resetTime: string;
  offsetActive: string;
  heroTitle: string;
  heroBody: string;
  trySampleReceipt: string;
  addNewCase: string;
  privacyRuleBanner: string;
  filterAll: string;
  filterActive: string;
  filterOverdue: string;
  filterCertificates: string;
  searchPlaceholder: string;
  noCasesTitle: string;
  noCasesBody: string;
  dayXofY: string; // "Day {x} of {y}, due {date}"
  dueDateLabel: string;
  noDeadlineNotice: string;
  statusOnTrack: string;
  statusDueSoon: string;
  statusDueToday: string;
  statusOverdue: string;
  statusCompleted: string;
  overdueByDays: string; // "Overdue by {days} day(s)"
  daysLeftLabel: string; // "{days} day(s) left"
  authorityLabel: string;
  firstAppellateLabel: string;
  secondAppellateLabel: string;
  feeLabel: string;
  validityLabel: string;
  officialPortalLink: string;
  draftAppealBtn: string;
  openRenewalBtn: string;
  markIssuedBtn: string;
  deleteCaseBtn: string;
  // Add case modal / view
  addCaseTitle: string;
  addCaseSubtitle: string;
  takePhotoBtn: string;
  capturePhotoBtn: string;
  switchCameraBtn: string;
  closeCameraBtn: string;
  cameraFallbackNote: string;
  uploadReceiptBtn: string;
  useSampleReceiptBtn: string;
  extractingReceipt: string;
  extractionSuccess: string;
  extractionFailed: string;
  serviceField: string;
  caseKindField: string;
  caseKindApplication: string;
  caseKindCertificate: string;
  applicationNumberField: string;
  applicantNameField: string;
  officeNameField: string;
  applicationDateField: string;
  certificateIssueDateField: string;
  certificateExpiryDateField: string;
  notesField: string;
  saveCaseBtn: string;
  cancelBtn: string;
  idRedactionNote: string;
  // Inbox & Reminders
  inboxTitle: string;
  inboxSubtitle: string;
  inboxEmpty: string;
  inboxBannerTitle: string;
  reminderDeadline7d: string;
  reminderDeadline2d: string;
  reminderDeadline0d: string;
  reminderDeadlineOverdue1d: string;
  reminderExpiry30d: string;
  reminderExpiry7d: string;
  reminderExpiry1d: string;
  viewCaseBtn: string;
  // Appeal drawer/panel
  appealTitle: string;
  appealDraftNotice: string;
  generatingAppeal: string;
  copyAppealBtn: string;
  copiedToast: string;
  appealSubjectLabel: string;
  appealAuthorityLabel: string;
  // Rejection reader
  rejectionTitle: string;
  rejectionSubtitle: string;
  uploadRejectionBtn: string;
  trySampleRejectionBtn: string;
  orPasteRejectionText: string;
  rejectionTextPlaceholder: string;
  analyzeRejectionBtn: string;
  analyzingRejection: string;
  rejectionServiceContext: string;
  rejectionReasonHeading: string;
  rejectionValidityHeading: string;
  rejectionFixHeading: string;
  validityLikelyValid: string;
  validityQuestionable: string;
  validityUnclear: string;
  // Renewal assistant
  renewalTitle: string;
  renewalSubtitle: string;
  selectCertificateLabel: string;
  noCertificatesNotice: string;
  expiryCountdownLabel: string;
  expiredDaysAgo: string;
  expiresInDays: string;
  requiredChecklistTitle: string;
  checkSupportingDocTitle: string;
  checkSupportingDocSubtitle: string;
  uploadSupportingDocBtn: string;
  useSampleDocPhotoBtn: string;
  checkingDocument: string;
  docStatusClearValid: string;
  docStatusBlurry: string;
  docStatusMismatch: string;
  docClarityLabel: string;
  docDetectedTypeLabel: string;
  docSuggestionsLabel: string;
  missingDocsSummary: string;
  allDocsCheckedOk: string;
  // Dashboard
  dashboardTitle: string;
  dashboardSubtitle: string;
  simulatedBanner: string;
  officeDeliveryTitle: string;
  topRejectionTitle: string;
  upcomingRenewalsTitle: string;
  officeCol: string;
  onTimeCol: string;
  medianDaysCol: string;
  reasonIncompleteIncome: string;
  reasonBlurryScan: string;
  reasonMissingVanshavali: string;
  reasonAddressMismatch: string;
  reasonUnsignedSelfDecl: string;
  closeBtn: string;
  // Smart document identification & auto-routing
  identifyingDocument: string;
  thisLooksLike: string; // "This looks like: {type} ({confidence})"
  changeDocTypeBtn: string;
  selectDocTypeLabel: string;
  confidenceLow: string;
  confidenceMedium: string;
  confidenceHigh: string;
  qualityLabel: string;
  qualityOk: string;
  qualityBlurry: string;
  qualityCropped: string;
  qualityTooDark: string;
  qualityPartial: string;
  docIssueDateLabel: string;
  docExpiryDateLabel: string;
  docIssuingAuthorityLabel: string;
  docUncertainFieldsLabel: string;
  routeRejectionTitle: string;
  routeRejectionBody: string;
  routeRejectionBtn: string;
  routeSupportingTitle: string;
  routeSupportingBody: string;
  routeSupportingBtn: string;
  routeCertificateNotice: string;
  routeCertificateBtn: string;
}

export const translations: Record<LanguageCode, TranslationDictionary> = {
  en: {
    appName: 'Haq Track',
    appSubtitle: 'Maharashtra Citizen Service Rights & Deadline Tracker',
    legalDisclaimer: 'Assistive tool, not legal advice',
    verifyPortal: 'Verify at the official portal',
    demoBadge: 'DEMO DATA',
    simulatedBadge: 'SIMULATED DATA',
    localSessionBadge: 'Local Session',
    cloudSyncedBadge: 'Saved in Firestore',
    languageLabel: 'Language',
    navCases: 'My Cases',
    navAdd: 'Scan Receipt',
    navInbox: 'Reminders',
    navRejection: 'Rejection Help',
    navRejectionShort: 'Rejection',
    navRenewal: 'Renewals',
    navDashboard: 'Insights',
    signInGoogle: 'Sign in with Google',
    signOut: 'Sign out',
    guestModeNotice: 'Guest demo mode active. Sign in with Google anytime to save your own cases in Firestore.',
    signedInAs: 'Signed in as',
    syncLocalPrompt: 'You have {count} local case(s) not yet saved to Firestore.',
    syncNow: 'Save to Firestore',
    fastForwardTitle: 'Fast-forward time (Demo)',
    effectiveDateLabel: 'Simulated date',
    plusOneDay: '+1 day',
    plusSevenDays: '+7 days',
    resetTime: 'Reset',
    offsetActive: '+{days}d offset',
    heroTitle: 'Know your service deadline. Protect your right to timely delivery.',
    heroBody:
      'Track Maharashtra Income, Caste, and Domicile certificates under the Right to Public Services Act. Scan receipts, get timely alerts, check rejection reasons, and prepare first appeals.',
    trySampleReceipt: 'Try with sample receipt',
    addNewCase: 'Add receipt or certificate',
    privacyRuleBanner: 'Privacy guarantee: 12-digit Aadhaar/ID numbers are automatically redacted and document images are never stored.',
    filterAll: 'All',
    filterActive: 'Active',
    filterOverdue: 'Overdue',
    filterCertificates: 'Certificates',
    searchPlaceholder: 'Search by application no. or office...',
    noCasesTitle: 'No matching cases found',
    noCasesBody: 'Scan a receipt photo or try the sample receipt to start tracking deadlines.',
    dayXofY: 'Day {x} of {y}, due {date}',
    dueDateLabel: 'Statutory due date',
    noDeadlineNotice: 'Verify timeline at the official portal',
    statusOnTrack: 'On track',
    statusDueSoon: 'Due soon',
    statusDueToday: 'Due today',
    statusOverdue: 'Overdue',
    statusCompleted: 'Issued',
    overdueByDays: 'Overdue by {days} day(s)',
    daysLeftLabel: '{days} day(s) left',
    authorityLabel: 'Designated Officer',
    firstAppellateLabel: 'First Appellate Authority',
    secondAppellateLabel: 'Second Appellate Authority',
    feeLabel: 'Official Fee',
    validityLabel: 'Validity',
    officialPortalLink: 'Open Aaple Sarkar Portal',
    draftAppealBtn: 'Draft First Appeal',
    openRenewalBtn: 'Renewal Assistant',
    markIssuedBtn: 'Mark Issued',
    deleteCaseBtn: 'Remove',
    addCaseTitle: 'Add Application or Certificate',
    addCaseSubtitle: 'Take a photo or upload a receipt. Gemini reads the fields, then you confirm before saving.',
    takePhotoBtn: 'Take Photo (Camera)',
    capturePhotoBtn: 'Capture Photo',
    switchCameraBtn: 'Switch Camera',
    closeCameraBtn: 'Close Camera',
    cameraFallbackNote: 'Live camera unavailable or blocked — choose a photo from your device.',
    uploadReceiptBtn: 'Upload Receipt / Certificate',
    useSampleReceiptBtn: 'Load Sample Receipt Photo',
    extractingReceipt: 'Reading receipt details with Gemini...',
    extractionSuccess: 'Details extracted. Please verify every field before saving.',
    extractionFailed: 'Could not read image automatically. Please enter or adjust the details below.',
    serviceField: 'Government Service',
    caseKindField: 'Record Type',
    caseKindApplication: 'Pending Application Receipt',
    caseKindCertificate: 'Issued Certificate (Track Expiry)',
    applicationNumberField: 'Application / Certificate Number',
    applicantNameField: 'Applicant Name',
    officeNameField: 'Issuing Office (Tehsil / SDO)',
    applicationDateField: 'Application Date',
    certificateIssueDateField: 'Certificate Issue Date',
    certificateExpiryDateField: 'Printed Expiry Date (optional if fixed validity)',
    notesField: 'Personal Notes',
    saveCaseBtn: 'Save Case',
    cancelBtn: 'Cancel',
    idRedactionNote: '12-digit IDs are never extracted or stored; images stay only in temporary preview.',
    inboxTitle: 'Deadline & Expiry Reminders',
    inboxSubtitle: 'Triggered deterministically at 7, 2, 0 days and overdue day 1 for applications, and 30, 7, 1 days before certificate expiry.',
    inboxEmpty: 'No milestone reminders for this date. Use the "+1 day" or "+7 days" fast-forward buttons to preview upcoming alerts.',
    inboxBannerTitle: '{count} milestone alert(s) active today',
    reminderDeadline7d: '7 days remaining until statutory due date ({date}).',
    reminderDeadline2d: 'Only 2 days left before due date ({date}). Check Aaple Sarkar status.',
    reminderDeadline0d: 'Due today ({date}). Final day of notified service timeline.',
    reminderDeadlineOverdue1d: 'First overdue day! Statutory deadline ({date}) has passed — eligible for First Appeal.',
    reminderExpiry30d: 'Certificate expires in 30 days ({date}). Start gathering renewal documents.',
    reminderExpiry7d: 'Certificate expires in 7 days ({date}). Submit renewal application soon.',
    reminderExpiry1d: 'Certificate expires tomorrow ({date})! Urgent renewal recommended.',
    viewCaseBtn: 'Open Case',
    appealTitle: 'Draft First Appeal Letter',
    appealDraftNotice: 'Draft only — please review all names, dates, and facts carefully before submitting. Assistive tool, not legal advice.',
    generatingAppeal: 'Drafting appeal letter from case facts and services.json...',
    copyAppealBtn: 'Copy Letter',
    copiedToast: 'Copied to clipboard',
    appealSubjectLabel: 'Subject',
    appealAuthorityLabel: 'Addressed To',
    rejectionTitle: 'Rejection Letter Reader',
    rejectionSubtitle: 'Upload a rejection notice photo or paste the text. Gemini explains the reason in plain language and checks it against official requirements.',
    uploadRejectionBtn: 'Upload Rejection Photo',
    trySampleRejectionBtn: 'Try with a sample rejection letter',
    orPasteRejectionText: 'Or paste rejection notice text',
    rejectionTextPlaceholder: 'Paste the exact reason or text from your rejection SMS/letter...',
    analyzeRejectionBtn: 'Explain Rejection',
    analyzingRejection: 'Analyzing rejection notice...',
    rejectionServiceContext: 'Service Applied For',
    rejectionReasonHeading: 'Plain-Language Explanation',
    rejectionValidityHeading: 'Does this rejection look valid?',
    rejectionFixHeading: 'What to fix before reapplying or appealing',
    validityLikelyValid: 'Appears aligned with required documents',
    validityQuestionable: 'May be questionable — verify or appeal',
    validityUnclear: 'Unclear — verify details at office/portal',
    renewalTitle: 'Certificate Renewal & Document Checker',
    renewalSubtitle: 'Check expiry countdowns, review official document checklists from services.json, and scan supporting documents for blur or mismatches.',
    selectCertificateLabel: 'Select Issued Certificate',
    noCertificatesNotice: 'No issued certificates tracked yet. Add a certificate or mark an active case as issued.',
    expiryCountdownLabel: 'Expiry Countdown',
    expiredDaysAgo: 'Expired {days} day(s) ago ({date})',
    expiresInDays: '{days} day(s) until expiry ({date})',
    requiredChecklistTitle: 'Required Documents Checklist',
    checkSupportingDocTitle: 'Check Supporting Document Photo',
    checkSupportingDocSubtitle: 'Upload a photo of a supporting document (e.g., ration card, electricity bill, salary slip). Gemini checks clarity and whether it matches the checklist.',
    uploadSupportingDocBtn: 'Scan Supporting Document',
    useSampleDocPhotoBtn: 'Use a sample document photo',
    checkingDocument: 'Checking document clarity and match...',
    docStatusClearValid: 'Clear & matches checklist requirement',
    docStatusBlurry: 'Blurry or unreadable image — retake photo in bright light',
    docStatusMismatch: 'Document does not match required checklist items',
    docClarityLabel: 'Clarity Check',
    docDetectedTypeLabel: 'Detected Document',
    docSuggestionsLabel: 'Recommended Action',
    missingDocsSummary: '{count} documents not yet checked by you',
    allDocsCheckedOk: 'All required checklist items verified!',
    dashboardTitle: 'Service Insights Dashboard',
    dashboardSubtitle: 'Aggregate regional trends to help citizens anticipate processing times and common pitfalls.',
    simulatedBanner: 'SIMULATED DATA — Illustrative figures for demonstration only, not live government statistics.',
    officeDeliveryTitle: 'On-Time Delivery by Office (Simulated)',
    topRejectionTitle: 'Top Rejection Reasons (Simulated)',
    upcomingRenewalsTitle: 'Tracked Upcoming Renewals',
    officeCol: 'Office / District',
    onTimeCol: 'On-Time %',
    medianDaysCol: 'Median Days',
    reasonIncompleteIncome: 'Incomplete income or Talathi report',
    reasonBlurryScan: 'Blurry or cropped document scan',
    reasonMissingVanshavali: 'Missing family tree (Vanshavali)',
    reasonAddressMismatch: 'Address mismatch across proofs',
    reasonUnsignedSelfDecl: 'Unsigned self-declaration form',
    closeBtn: 'Close',
    identifyingDocument: 'Identifying document...',
    thisLooksLike: 'This looks like: {type} ({confidence})',
    changeDocTypeBtn: 'Change',
    selectDocTypeLabel: 'Choose correct document type',
    confidenceLow: 'low confidence',
    confidenceMedium: 'medium confidence',
    confidenceHigh: 'high confidence',
    qualityLabel: 'Image quality',
    qualityOk: 'OK',
    qualityBlurry: 'Blurry',
    qualityCropped: 'Cropped',
    qualityTooDark: 'Too dark',
    qualityPartial: 'Partial',
    docIssueDateLabel: 'Issue date',
    docExpiryDateLabel: 'Expiry date',
    docIssuingAuthorityLabel: 'Issuing authority',
    docUncertainFieldsLabel: 'Uncertain fields',
    routeRejectionTitle: 'Rejection letter or notice detected',
    routeRejectionBody: 'Open this photo directly in Rejection Help to explain the reason in plain language and see what to fix.',
    routeRejectionBtn: 'Open in Rejection Help',
    routeSupportingTitle: 'Supporting document detected',
    routeSupportingBody: 'Open this photo in Renewals to verify clarity and match it against the official document checklist.',
    routeSupportingBtn: 'Open in Renewals',
    routeCertificateNotice: 'Issued certificate detected — expiry tracking fields have been prefilled below.',
    routeCertificateBtn: 'Open in Renewals',
  } as TranslationDictionary & { navRejectionShort: string },

  hi: {
    appName: 'हक ट्रैक',
    appSubtitle: 'महाराष्ट्र नागरिक सेवा समय-सीमा एवं अधिकार ट्रैकर',
    legalDisclaimer: 'सहायक उपकरण, कानूनी सलाह नहीं',
    verifyPortal: 'आधिकारिक पोर्टल पर सत्यापित करें',
    demoBadge: 'डेमो डेटा',
    simulatedBadge: 'अनुमानित (सिम्युलेटेड) डेटा',
    localSessionBadge: 'स्थानीय सत्र',
    cloudSyncedBadge: 'Firestore में सहेजा गया',
    languageLabel: 'भाषा',
    navCases: 'मेरे मामले',
    navAdd: 'रसीद स्कैन',
    navInbox: 'रिमाइंडर',
    navRejection: 'अस्वीकृति सहायता',
    navRejectionShort: 'अस्वीकृति',
    navRenewal: 'नवीनीकरण',
    navDashboard: 'डैशबोर्ड',
    signInGoogle: 'Google से साइन इन करें',
    signOut: 'साइन आउट',
    guestModeNotice: 'गेस्ट डेमो मोड सक्रिय है। अपने मामले Firestore में सहेजने के लिए कभी भी Google से साइन इन करें।',
    signedInAs: 'साइन इन:',
    syncLocalPrompt: 'आपके {count} स्थानीय मामले अभी Firestore में सहेजे नहीं गए हैं।',
    syncNow: 'Firestore में सहेजें',
    fastForwardTitle: 'समय आगे बढ़ाएं (डेमो)',
    effectiveDateLabel: 'अनुमानित तिथि',
    plusOneDay: '+1 दिन',
    plusSevenDays: '+7 दिन',
    resetTime: 'रीसेट',
    offsetActive: '+{days} दिन आगे',
    heroTitle: 'अपनी सेवा की समय-सीमा जानें। समय पर प्रमाणपत्र का अधिकार सुरक्षित रखें।',
    heroBody:
      'महाराष्ट्र लोक सेवा अधिकार अधिनियम के तहत आय, जाति और निवास प्रमाण पत्र ट्रैक करें। रसीद स्कैन करें, समय पर अलर्ट पाएं, अस्वीकृति कारण समझें और प्रथम अपील तैयार करें।',
    trySampleReceipt: 'सैंपल रसीद से आज़माएं',
    addNewCase: 'रसीद या प्रमाणपत्र जोड़ें',
    privacyRuleBanner: 'गोपनीयता सुरक्षा: 12-अंकों का आधार/आईडी नंबर स्वतः हटा दिया जाता है और दस्तावेज़ की छवियां कभी सहेजी नहीं जातीं।',
    filterAll: 'सभी',
    filterActive: 'सक्रिय',
    filterOverdue: 'विलंबित',
    filterCertificates: 'प्रमाणपत्र',
    searchPlaceholder: 'आवेदन संख्या या कार्यालय से खोजें...',
    noCasesTitle: 'कोई मामला नहीं मिला',
    noCasesBody: 'समय-सीमा ट्रैक करने के लिए रसीद की फोटो लें या सैंपल रसीद आज़माएं।',
    dayXofY: 'दिन {x} / {y}, अंतिम तिथि {date}',
    dueDateLabel: 'नियत अंतिम तिथि',
    noDeadlineNotice: 'आधिकारिक पोर्टल पर समय-सीमा सत्यापित करें',
    statusOnTrack: 'समय पर',
    statusDueSoon: 'जल्द देय',
    statusDueToday: 'आज अंतिम दिन',
    statusOverdue: 'समय-सीमा समाप्त',
    statusCompleted: 'जारी',
    overdueByDays: '{days} दिन की देरी',
    daysLeftLabel: '{days} दिन शेष',
    authorityLabel: 'पदनामित अधिकारी',
    firstAppellateLabel: 'प्रथम अपीलीय प्राधिकारी',
    secondAppellateLabel: 'द्वितीय अपीलीय प्राधिकारी',
    feeLabel: 'आधिकारिक शुल्क',
    validityLabel: 'वैधता',
    officialPortalLink: 'आपले सरकार पोर्टल खोलें',
    draftAppealBtn: 'प्रथम अपील ड्राफ्ट करें',
    openRenewalBtn: 'नवीनीकरण सहायक',
    markIssuedBtn: 'जारी चिह्नित करें',
    deleteCaseBtn: 'हटाएं',
    addCaseTitle: 'आवेदन या प्रमाणपत्र जोड़ें',
    addCaseSubtitle: 'रसीद की फोटो लें या अपलोड करें। Gemini विवरण पढ़ेगा, जिसे आप सहेजने से पहले संपादित कर सकते हैं।',
    takePhotoBtn: 'फोटो लें (कैमरा)',
    capturePhotoBtn: 'फोटो खींचें',
    switchCameraBtn: 'कैमरा बदलें',
    closeCameraBtn: 'कैमरा बंद करें',
    cameraFallbackNote: 'लाइव कैमरा उपलब्ध नहीं है — डिवाइस से फोटो चुनें।',
    uploadReceiptBtn: 'रसीद / प्रमाणपत्र अपलोड करें',
    useSampleReceiptBtn: 'सैंपल रसीद फोटो लोड करें',
    extractingReceipt: 'Gemini द्वारा रसीद पढ़ी जा रही है...',
    extractionSuccess: 'विवरण प्राप्त हो गया। कृपया सहेजने से पहले सभी जानकारी जांचें।',
    extractionFailed: 'छवि स्वतः पढ़ी नहीं जा सकी। कृपया नीचे विवरण दर्ज करें।',
    serviceField: 'सरकारी सेवा',
    caseKindField: 'प्रकार',
    caseKindApplication: 'लंबित आवेदन रसीद',
    caseKindCertificate: 'जारी प्रमाणपत्र (वैधता ट्रैक करें)',
    applicationNumberField: 'आवेदन / प्रमाणपत्र संख्या',
    applicantNameField: 'आवेदक का नाम',
    officeNameField: 'कार्यालय (तहसील / SDO)',
    applicationDateField: 'आवेदन तिथि',
    certificateIssueDateField: 'प्रमाणपत्र जारी तिथि',
    certificateExpiryDateField: 'मुद्रित समाप्ति तिथि (वैकल्पिक)',
    notesField: 'व्यक्तिगत टिप्पणी',
    saveCaseBtn: 'मामला सहेजें',
    cancelBtn: 'रद्द करें',
    idRedactionNote: '12-अंकों की आईडी कभी नहीं पढ़ी या सहेजी जाती; छवियां केवल अस्थायी पूर्वावलोकन में रहती हैं।',
    inboxTitle: 'समय-सीमा और समाप्ति रिमाइंडर',
    inboxSubtitle: 'आवेदन के लिए 7, 2, 0 दिन व पहले देरी वाले दिन, और प्रमाणपत्र समाप्ति से 30, 7, 1 दिन पहले स्वतः अलर्ट।',
    inboxEmpty: 'इस तिथि के लिए कोई रिमाइंडर नहीं है। आगामी अलर्ट देखने के लिए "+1 दिन" या "+7 दिन" बटन दबाएं।',
    inboxBannerTitle: 'आज {count} महत्वपूर्ण रिमाइंडर सक्रिय हैं',
    reminderDeadline7d: 'नियत तिथि ({date}) में 7 दिन शेष हैं।',
    reminderDeadline2d: 'अंतिम तिथि ({date}) में केवल 2 दिन शेष। आपले सरकार पर स्थिति जांचें।',
    reminderDeadline0d: 'आज अंतिम तिथि ({date}) है। अधिसूचित सेवा अवधि का अंतिम दिन।',
    reminderDeadlineOverdue1d: 'विलंब का पहला दिन! नियत तिथि ({date}) बीत चुकी है — आप प्रथम अपील कर सकते हैं।',
    reminderExpiry30d: 'प्रमाणपत्र 30 दिनों में ({date}) समाप्त होगा। नवीनीकरण दस्तावेज़ तैयार करें।',
    reminderExpiry7d: 'प्रमाणपत्र 7 दिनों में ({date}) समाप्त होगा। जल्द नवीनीकरण आवेदन करें।',
    reminderExpiry1d: 'प्रमाणपत्र कल ({date}) समाप्त हो रहा है! तुरंत नवीनीकरण करें।',
    viewCaseBtn: 'मामला खोलें',
    appealTitle: 'प्रथम अपील पत्र (ड्राफ्ट)',
    appealDraftNotice: 'यह केवल एक ड्राफ्ट है — जमा करने से पहले सभी नाम, तिथियां और तथ्य जांचें। सहायक उपकरण, कानूनी सलाह नहीं।',
    generatingAppeal: 'मामले के तथ्यों और services.json से अपील पत्र तैयार हो रहा है...',
    copyAppealBtn: 'पत्र कॉपी करें',
    copiedToast: 'क्लिपबोर्ड पर कॉपी हो गया',
    appealSubjectLabel: 'विषय',
    appealAuthorityLabel: 'सेवा में',
    rejectionTitle: 'अस्वीकृति पत्र पाठक',
    rejectionSubtitle: 'अस्वीकृति पत्र की फोटो अपलोड करें या पाठ पेस्ट करें। Gemini सरल भाषा में कारण समझाएगा और सुधार बताएगा।',
    uploadRejectionBtn: 'अस्वीकृति पत्र अपलोड करें',
    trySampleRejectionBtn: 'सैंपल अस्वीकृति पत्र आज़माएं',
    orPasteRejectionText: 'या अस्वीकृति संदेश/पत्र का पाठ पेस्ट करें',
    rejectionTextPlaceholder: 'अपने अस्वीकृति SMS या पत्र का कारण यहां पेस्ट करें...',
    analyzeRejectionBtn: 'कारण समझें',
    analyzingRejection: 'अस्वीकृति पत्र का विश्लेषण हो रहा है...',
    rejectionServiceContext: 'आवेदित सेवा',
    rejectionReasonHeading: 'सरल भाषा में कारण',
    rejectionValidityHeading: 'क्या यह अस्वीकृति उचित प्रतीत होती है?',
    rejectionFixHeading: 'दोबारा आवेदन या अपील से पहले क्या सुधारें',
    validityLikelyValid: 'आवश्यक दस्तावेज़ों के अनुसार उचित प्रतीत होती है',
    validityQuestionable: 'संदिग्ध प्रतीत होती है — सत्यापित करें या अपील करें',
    validityUnclear: 'अस्पष्ट — कार्यालय या पोर्टल पर जांचें',
    renewalTitle: 'प्रमाणपत्र नवीनीकरण एवं दस्तावेज़ जांच',
    renewalSubtitle: 'समाप्ति उलटी गिनती देखें, services.json से आवश्यक दस्तावेज़ सूची जांचें, और सहायक दस्तावेज़ों की स्पष्टता जांचें।',
    selectCertificateLabel: 'जारी प्रमाणपत्र चुनें',
    noCertificatesNotice: 'अभी कोई जारी प्रमाणपत्र नहीं है। प्रमाणपत्र जोड़ें या किसी मामले को जारी चिह्नित करें।',
    expiryCountdownLabel: 'समाप्ति उलटी गिनती',
    expiredDaysAgo: '{days} दिन पहले समाप्त ({date})',
    expiresInDays: 'समाप्ति में {days} दिन शेष ({date})',
    requiredChecklistTitle: 'आवश्यक दस्तावेज़ सूची',
    checkSupportingDocTitle: 'सहायक दस्तावेज़ फोटो जांचें',
    checkSupportingDocSubtitle: 'राशन कार्ड, बिजली बिल, वेतन पर्ची आदि अपलोड करें। Gemini स्पष्टता और सही दस्तावेज़ की जांच करेगा।',
    uploadSupportingDocBtn: 'सहायक दस्तावेज़ स्कैन करें',
    useSampleDocPhotoBtn: 'सैंपल दस्तावेज़ फोटो उपयोग करें',
    checkingDocument: 'दस्तावेज़ की स्पष्टता और मिलान की जांच हो रही है...',
    docStatusClearValid: 'स्पष्ट है और आवश्यक सूची से मेल खाता है',
    docStatusBlurry: 'छवि धुंधली या अपठनीय है — अच्छी रोशनी में दोबारा फोटो लें',
    docStatusMismatch: 'दस्तावेज़ आवश्यक सूची से मेल नहीं खाता',
    docClarityLabel: 'स्पष्टता जांच',
    docDetectedTypeLabel: 'पहचाना गया दस्तावेज़',
    docSuggestionsLabel: 'सुझावित कदम',
    missingDocsSummary: '{count} दस्तावेज़ अभी आपके द्वारा जांचे नहीं गए',
    allDocsCheckedOk: 'सभी आवश्यक दस्तावेज़ जांच लिए गए!',
    dashboardTitle: 'सेवा विश्लेषण डैशबोर्ड',
    dashboardSubtitle: 'नागरिकों को सेवा समय और सामान्य त्रुटियों को समझने में मदद के लिए क्षेत्रीय रुझान।',
    simulatedBanner: 'अनुमानित (सिम्युलेटेड) डेटा — केवल प्रदर्शन हेतु उदाहरण आंकड़े, वास्तविक सरकारी आंकड़े नहीं।',
    officeDeliveryTitle: 'कार्यालय के अनुसार समय पर सेवा (सिम्युलेटेड)',
    topRejectionTitle: 'अस्वीकृति के प्रमुख कारण (सिम्युलेटेड)',
    upcomingRenewalsTitle: 'ट्रैक किए गए आगामी नवीनीकरण',
    officeCol: 'कार्यालय / जिला',
    onTimeCol: 'समय पर %',
    medianDaysCol: 'औसत दिन',
    reasonIncompleteIncome: 'अधूरी आय या तलाठी रिपोर्ट',
    reasonBlurryScan: 'धुंधला या कटा हुआ दस्तावेज़ स्कैन',
    reasonMissingVanshavali: 'वंशावली (फैमिली ट्री) अनुपस्थित',
    reasonAddressMismatch: 'दस्तावेज़ों में पते का अंतर',
    reasonUnsignedSelfDecl: 'बिना हस्ताक्षर का स्व-घोषणा पत्र',
    closeBtn: 'बंद करें',
    identifyingDocument: 'दस्तावेज़ की पहचान हो रही है...',
    thisLooksLike: 'यह प्रतीत होता है: {type} ({confidence})',
    changeDocTypeBtn: 'बदलें',
    selectDocTypeLabel: 'सही दस्तावेज़ प्रकार चुनें',
    confidenceLow: 'कम विश्वास',
    confidenceMedium: 'मध्यम विश्वास',
    confidenceHigh: 'उच्च विश्वास',
    qualityLabel: 'छवि गुणवत्ता',
    qualityOk: 'स्पष्ट (ठीक)',
    qualityBlurry: 'धुंधला',
    qualityCropped: 'कटा हुआ',
    qualityTooDark: 'बहुत अंधेरा',
    qualityPartial: 'अधूरा',
    docIssueDateLabel: 'जारी तिथि',
    docExpiryDateLabel: 'समाप्ति तिथि',
    docIssuingAuthorityLabel: 'जारीकर्ता प्राधिकारी',
    docUncertainFieldsLabel: 'अनिश्चित फ़ील्ड',
    routeRejectionTitle: 'अस्वीकृति पत्र या नोटिस पहचाना गया',
    routeRejectionBody: 'सरल भाषा में कारण समझने और सुधार देखने के लिए इसे सीधे अस्वीकृति सहायता में खोलें।',
    routeRejectionBtn: 'अस्वीकृति सहायता में खोलें',
    routeSupportingTitle: 'सहायक दस्तावेज़ पहचाना गया',
    routeSupportingBody: 'स्पष्टता जांचने और आधिकारिक सूची से मिलान करने के लिए इसे नवीनीकरण जांच में खोलें।',
    routeSupportingBtn: 'नवीनीकरण में खोलें',
    routeCertificateNotice: 'जारी प्रमाणपत्र पहचाना गया — समाप्ति ट्रैकिंग फ़ील्ड नीचे भर दिए गए हैं।',
    routeCertificateBtn: 'नवीनीकरण में खोलें',
  } as TranslationDictionary & { navRejectionShort: string },

  mr: {
    appName: 'हक्क ट्रॅक',
    appSubtitle: 'महाराष्ट्र नागरिक सेवा हक्क व मुदत ट्रॅकर',
    legalDisclaimer: 'सहाय्यक साधन, कायदेशीर सल्ला नाही',
    verifyPortal: 'अधिकृत पोर्टलवर पडताळा',
    demoBadge: 'डेमो डेटा',
    simulatedBadge: 'अंदाजित (सिम्युलेटेड) डेटा',
    localSessionBadge: 'स्थानिक सत्र',
    cloudSyncedBadge: 'Firestore मध्ये जतन',
    languageLabel: 'भाषा',
    navCases: 'माझे अर्ज',
    navAdd: 'पावती स्कॅन',
    navInbox: 'सूचना',
    navRejection: 'नाकार मदत',
    navRejectionShort: 'नाकार',
    navRenewal: 'नूतनीकरण',
    navDashboard: 'डॅशबोर्ड',
    signInGoogle: 'Google ने साइन इन करा',
    signOut: 'साइन आउट',
    guestModeNotice: 'अतिथी डेमो मोड सुरू आहे. तुमचे अर्ज Firestore मध्ये जतन करण्यासाठी कधीही Google ने साइन इन करा.',
    signedInAs: 'साइन इन:',
    syncLocalPrompt: 'तुमचे {count} स्थानिक अर्ज अद्याप Firestore मध्ये जतन केलेले नाहीत.',
    syncNow: 'Firestore मध्ये जतन करा',
    fastForwardTitle: 'वेळ पुढे न्या (डेमो)',
    effectiveDateLabel: 'नमुना दिनांक',
    plusOneDay: '+१ दिवस',
    plusSevenDays: '+७ दिवस',
    resetTime: 'मूळ स्थिती',
    offsetActive: '+{days} दिवस पुढे',
    heroTitle: 'तुमच्या सेवेची मुदत जाणून घ्या. वेळेत प्रमाणपत्र मिळवण्याचा हक्क जपा.',
    heroBody:
      'महाराष्ट्र लोकसेवा हक्क अधिनियमांतर्गत उत्पन्न, जात आणि अधिवास प्रमाणपत्रे ट्रॅक करा. पावती स्कॅन करा, वेळेत सूचना मिळवा, नाकारण्याचे कारण समजून घ्या आणि प्रथम अपील तयार करा.',
    trySampleReceipt: 'नमुना पावतीसह तपासा',
    addNewCase: 'पावती किंवा दाखला जोडा',
    privacyRuleBanner: 'गोपनीयता संरक्षण: १२-अंकी आधार/ओळख क्रमांक आपोआप काढून टाकले जातात आणि कागदपत्रांचे फोटो कधीही साठवले जात नाहीत.',
    filterAll: 'सर्व',
    filterActive: 'सुरू असलेले',
    filterOverdue: 'मुदतबाह्य',
    filterCertificates: 'प्रमाणपत्रे',
    searchPlaceholder: 'अर्ज क्रमांक किंवा कार्यालयानुसार शोधा...',
    noCasesTitle: 'कोणतेही अर्ज आढळले नाहीत',
    noCasesBody: 'मुदत ट्रॅक करण्यासाठी पावतीचा फोटो काढा किंवा नमुना पावती वापरून पहा.',
    dayXofY: 'दिवस {x} / {y}, अंतिम तारीख {date}',
    dueDateLabel: 'नियोजित अंतिम तारीख',
    noDeadlineNotice: 'अधिकृत पोर्टलवर मुदत पडताळा',
    statusOnTrack: 'वेळेवर',
    statusDueSoon: 'लवकरच मुदत',
    statusDueToday: 'आज अंतिम दिवस',
    statusOverdue: 'मुदत उलटली',
    statusCompleted: 'जारी झाले',
    overdueByDays: '{days} दिवसांचा विलंब',
    daysLeftLabel: '{days} दिवस शिल्लक',
    authorityLabel: 'पदनिर्देशित अधिकारी',
    firstAppellateLabel: 'प्रथम अपिलीय प्राधिकारी',
    secondAppellateLabel: 'द्वितीय अपिलीय प्राधिकारी',
    feeLabel: 'अधिकृत शुल्क',
    validityLabel: 'वैधता',
    officialPortalLink: 'आपले सरकार पोर्टल उघडा',
    draftAppealBtn: 'प्रथम अपील मसुदा',
    openRenewalBtn: 'नूतनीकरण सहाय्यक',
    markIssuedBtn: 'जारी नोंदवा',
    deleteCaseBtn: 'काढून टाका',
    addCaseTitle: 'अर्ज किंवा प्रमाणपत्र जोडा',
    addCaseSubtitle: 'पावतीचा फोटो काढा किंवा अपलोड करा. Gemini तपशील वाचेल, जतन करण्यापूर्वी तुम्ही तपासू शकता.',
    takePhotoBtn: 'फोटो काढा (कॅमेरा)',
    capturePhotoBtn: 'फोटो कॅप्चर करा',
    switchCameraBtn: 'कॅमेरा बदला',
    closeCameraBtn: 'कॅमेरा बंद करा',
    cameraFallbackNote: 'थेट कॅमेरा उपलब्ध नाही — डिव्हाइसमधून फोटो निवडा.',
    uploadReceiptBtn: 'पावती / प्रमाणपत्र अपलोड करा',
    useSampleReceiptBtn: 'नमुना पावती फोटो लोड करा',
    extractingReceipt: 'Gemini पावती वाचत आहे...',
    extractionSuccess: 'तपशील प्राप्त झाले. जतन करण्यापूर्वी सर्व माहिती तपासा.',
    extractionFailed: 'फोटो आपोआप वाचता आला नाही. कृपया खाली तपशील भरा.',
    serviceField: 'शासकीय सेवा',
    caseKindField: 'नोंद प्रकार',
    caseKindApplication: 'प्रलंबित अर्ज पावती',
    caseKindCertificate: 'जारी प्रमाणपत्र (मुदत ट्रॅक करा)',
    applicationNumberField: 'अर्ज / प्रमाणपत्र क्रमांक',
    applicantNameField: 'अर्जदाराचे नाव',
    officeNameField: 'कार्यालय (तहसील / प्रांताधिकारी)',
    applicationDateField: 'अर्जाची तारीख',
    certificateIssueDateField: 'प्रमाणपत्र जारी तारीख',
    certificateExpiryDateField: 'छापील अंतिम मुदत (ऐच्छिक)',
    notesField: 'वैयक्तिक नोंदी',
    saveCaseBtn: 'अर्ज जतन करा',
    cancelBtn: 'रद्द करा',
    idRedactionNote: '१२-अंकी ओळख क्रमांक कधीही काढले किंवा साठवले जात नाहीत; फोटो केवळ तात्पुरत्या तपासणीसाठी राहतात.',
    inboxTitle: 'मुदत व नूतनीकरण सूचना',
    inboxSubtitle: 'अर्जासाठी ७, २, ० दिवस व विलंबाच्या पहिल्या दिवशी, आणि प्रमाणपत्र संपण्यापूर्वी ३०, ७, १ दिवस आधी सूचना.',
    inboxEmpty: 'या तारखेसाठी कोणतीही सूचना नाही. पुढील सूचना पाहण्यासाठी "+१ दिवस" किंवा "+७ दिवस" बटण वापरा.',
    inboxBannerTitle: 'आज {count} महत्त्वाच्या सूचना सक्रिय आहेत',
    reminderDeadline7d: 'अंतिम मुदतीस ({date}) ७ दिवस शिल्लक आहेत.',
    reminderDeadline2d: 'अंतिम तारखेस ({date}) फक्त २ दिवस शिल्लक. आपले सरकार पोर्टलवर स्थिती तपासा.',
    reminderDeadline0d: 'आज अंतिम मुदत ({date}) आहे. अधिसूचित सेवा मुदतीचा शेवटचा दिवस.',
    reminderDeadlineOverdue1d: 'विलंबाचा पहिला दिवस! मुदत ({date}) उलटली आहे — प्रथम अपिलासाठी पात्र.',
    reminderExpiry30d: 'प्रमाणपत्र ३० दिवसांत ({date}) संपेल. नूतनीकरणाची कागदपत्रे तयार ठेवा.',
    reminderExpiry7d: 'प्रमाणपत्र ७ दिवसांत ({date}) संपेल. लवकरच नूतनीकरण अर्ज करा.',
    reminderExpiry1d: 'प्रमाणपत्र उद्या ({date}) संपत आहे! तात्काळ नूतनीकरण करा.',
    viewCaseBtn: 'अर्ज पहा',
    appealTitle: 'प्रथम अपील अर्जाचा मसुदा',
    appealDraftNotice: 'हा केवळ मसुदा आहे — सादर करण्यापूर्वी सर्व नावे, तारखा व तपशील तपासा. सहाय्यक साधन, कायदेशीर सल्ला नाही.',
    generatingAppeal: 'अर्ज तपशील व services.json वरून अपील मसुदा तयार होत आहे...',
    copyAppealBtn: 'मसुदा कॉपी करा',
    copiedToast: 'क्लिपबोर्डवर कॉपी केले',
    appealSubjectLabel: 'विषय',
    appealAuthorityLabel: 'प्रति',
    rejectionTitle: 'नाकार पत्र वाचक',
    rejectionSubtitle: 'नाकार पत्राचा फोटो अपलोड करा किंवा मजकूर पेस्ट करा. Gemini सोप्या भाषेत कारण समजावेल आणि सुधारणा सुचवेल.',
    uploadRejectionBtn: 'नाकार पत्र अपलोड करा',
    trySampleRejectionBtn: 'नमुना नाकार पत्रासह तपासा',
    orPasteRejectionText: 'किंवा नाकार संदेशाचा मजकूर पेस्ट करा',
    rejectionTextPlaceholder: 'तुमच्या नाकार SMS किंवा पत्रातील कारण येथे पेस्ट करा...',
    analyzeRejectionBtn: 'कारण समजावून घ्या',
    analyzingRejection: 'नाकार पत्राचे विश्लेषण सुरू आहे...',
    rejectionServiceContext: 'अर्ज केलेली सेवा',
    rejectionReasonHeading: 'सोप्या भाषेत स्पष्टीकरण',
    rejectionValidityHeading: 'हा नाकार योग्य वाटतो का?',
    rejectionFixHeading: 'पुन्हा अर्ज किंवा अपिलापूर्वी काय दुरुस्त करावे',
    validityLikelyValid: 'आवश्यक कागदपत्रांनुसार योग्य वाटतो',
    validityQuestionable: 'शंकास्पद वाटतो — पडताळा किंवा अपील करा',
    validityUnclear: 'अस्पष्ट — कार्यालयात किंवा पोर्टलवर खात्री करा',
    renewalTitle: 'प्रमाणपत्र नूतनीकरण व कागदपत्र तपासणी',
    renewalSubtitle: 'मुदत उलटी मोजणी पहा, services.json मधील आवश्यक कागदपत्रांची यादी तपासा आणि जोडलेल्या कागदपत्रांची स्पष्टता तपासा.',
    selectCertificateLabel: 'जारी प्रमाणपत्र निवडा',
    noCertificatesNotice: 'अद्याप कोणतेही जारी प्रमाणपत्र नाही. प्रमाणपत्र जोडा किंवा अर्जाची स्थिती जारी म्हणून नोंदवा.',
    expiryCountdownLabel: 'मुदत समाप्ती मोजणी',
    expiredDaysAgo: '{days} दिवसांपूर्वी मुदत संपली ({date})',
    expiresInDays: 'मुदत संपण्यास {days} दिवस शिल्लक ({date})',
    requiredChecklistTitle: 'आवश्यक कागदपत्रांची यादी',
    checkSupportingDocTitle: 'सहाय्यक कागदपत्र फोटो तपासा',
    checkSupportingDocSubtitle: 'रेशन कार्ड, वीज बिल, पगार पत्रक इ. अपलोड करा. Gemini फोटोची स्पष्टता आणि योग्य प्रकार तपासेल.',
    uploadSupportingDocBtn: 'कागदपत्र स्कॅन करा',
    useSampleDocPhotoBtn: 'नमुना कागदपत्र फोटो वापरा',
    checkingDocument: 'कागदपत्राची स्पष्टता व जुळणी तपासत आहे...',
    docStatusClearValid: 'स्पष्ट आहे आणि आवश्यक यादीशी जुळते',
    docStatusBlurry: 'फोटो धूसर किंवा अस्पष्ट आहे — चांगल्या प्रकाशात पुन्हा फोटो काढा',
    docStatusMismatch: 'हे कागदपत्र आवश्यक यादीशी जुळत नाही',
    docClarityLabel: 'स्पष्टता तपासणी',
    docDetectedTypeLabel: 'ओळखलेले कागदपत्र',
    docSuggestionsLabel: 'पुढील पायरी',
    missingDocsSummary: '{count} कागदपत्रे अद्याप तुम्ही तपासलेली नाहीत',
    allDocsCheckedOk: 'सर्व आवश्यक कागदपत्रे तपासली गेली!',
    dashboardTitle: 'सेवा विश्लेषण डॅशबोर्ड',
    dashboardSubtitle: 'नागरिकांना सेवा कालावधी आणि सामान्य त्रुटी समजण्यासाठी प्रादेशिक कल.',
    simulatedBanner: 'अंदाजित (सिम्युलेटेड) डेटा — केवळ प्रात्यक्षिकासाठी नमुना आकडेवारी, प्रत्यक्ष शासकीय आकडेवारी नाही.',
    officeDeliveryTitle: 'कार्यालयांनुसार वेळेवर सेवा (सिम्युलेटेड)',
    topRejectionTitle: 'अर्ज नाकारण्याची प्रमुख कारणे (सिम्युलेटेड)',
    upcomingRenewalsTitle: 'ट्रॅक केलेली आगामी नूतनीकरणे',
    officeCol: 'कार्यालय / जिल्हा',
    onTimeCol: 'वेळेवर %',
    medianDaysCol: 'सरासरी दिवस',
    reasonIncompleteIncome: 'अपूर्ण उत्पन्न किंवा तलाठी अहवाल',
    reasonBlurryScan: 'धूसर किंवा कापलेला कागदपत्र स्कॅन',
    reasonMissingVanshavali: 'वंशावळ (कौटुंबिक वृक्ष) नसणे',
    reasonAddressMismatch: 'कागदपत्रांमध्ये पत्त्यातील तफावत',
    reasonUnsignedSelfDecl: 'स्वाक्षरी नसलेले स्वयंघोषणापत्र',
    closeBtn: 'बंद करा',
    identifyingDocument: 'कागदपत्र ओळखत आहे...',
    thisLooksLike: 'हे असे दिसते: {type} ({confidence})',
    changeDocTypeBtn: 'बदला',
    selectDocTypeLabel: 'योग्य कागदपत्र प्रकार निवडा',
    confidenceLow: 'कमी खात्री',
    confidenceMedium: 'मध्यम खात्री',
    confidenceHigh: 'जास्त खात्री',
    qualityLabel: 'फोटो गुणवत्ता',
    qualityOk: 'चांगले (स्पष्ट)',
    qualityBlurry: 'धूसर',
    qualityCropped: 'कापलेले',
    qualityTooDark: 'खूप अंधार',
    qualityPartial: 'अपूर्ण',
    docIssueDateLabel: 'जारी तारीख',
    docExpiryDateLabel: 'मुदत समाप्ती तारीख',
    docIssuingAuthorityLabel: 'जारी करणारे प्राधिकरण',
    docUncertainFieldsLabel: 'अनिश्चित तपशील',
    routeRejectionTitle: 'नाकार पत्र किंवा नोटीस आढळली',
    routeRejectionBody: 'सोप्या भाषेत कारण समजून घेण्यासाठी व पुढील उपाय पाहण्यासाठी हा फोटो थेट नाकार मदतीमध्ये उघडा.',
    routeRejectionBtn: 'नाकार मदतीमध्ये उघडा',
    routeSupportingTitle: 'सहाय्यक कागदपत्र आढळले',
    routeSupportingBody: 'स्पष्टता तपासण्यासाठी व आवश्यक यादीशी जुळणी पाहण्यासाठी नूतनीकरण तपासणीत उघडा.',
    routeSupportingBtn: 'नूतनीकरणात उघडा',
    routeCertificateNotice: 'जारी प्रमाणपत्र आढळले — मुदत ट्रॅकिंगचे तपशील खाली भरले आहेत.',
    routeCertificateBtn: 'नूतनीकरणात उघडा',
  } as TranslationDictionary & { navRejectionShort: string },
};

export type AppTranslation = TranslationDictionary & { navRejectionShort: string };
