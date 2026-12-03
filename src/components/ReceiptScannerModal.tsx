import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  FileImage,
  FileSearch,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { getLocalizedText, servicesCatalog } from '../data/serviceCatalog';
import { getDocumentSpec } from '../data/supportedDocuments';
import { useLocale } from '../i18n/LocaleContext';
import {
  DocumentIdentificationResult,
  ExtractedReceiptResult,
  HaqCase,
  RoutedDocumentPayload,
  SupportedDocumentType,
} from '../types';
import { getEffectiveTodayIso } from '../utils/deadlineMath';
import { fileToBase64, identifyDocumentFromBlob } from '../utils/documentValidator';
import { redactSensitiveIds } from '../utils/redact';
import {
  applyDocumentTypeOverride,
  DocumentIdentificationBanner,
} from './DocumentIdentificationBanner';
import { LiveCameraPanel } from './LiveCameraPanel';

interface ReceiptScannerModalProps {
  isOpen: boolean;
  autoLoadSample?: boolean;
  onClose: () => void;
  onSaveCase: (newCase: Omit<HaqCase, 'id' | 'userId'>) => Promise<void>;
  onRouteToRejection?: (payload: RoutedDocumentPayload) => void;
  onRouteToRenewal?: (payload: RoutedDocumentPayload) => void;
}

const SAMPLE_RECEIPT_URL = '/src/assets/images/sample_service_receipt_1796275491340.jpg';

export function ReceiptScannerModal({
  isOpen,
  autoLoadSample = false,
  onClose,
  onSaveCase,
  onRouteToRejection,
  onRouteToRenewal,
}: ReceiptScannerModalProps) {
  const { lang, t } = useLocale();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [lastBlob, setLastBlob] = useState<Blob | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [extracting, setExtracting] = useState(false);
  const [identifying, setIdentifying] = useState(false);
  const [identification, setIdentification] = useState<DocumentIdentificationResult | null>(null);
  const [extractionStatus, setExtractionStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [extractionNote, setExtractionNote] = useState('');
  const [saving, setSaving] = useState(false);

  const todayIso = getEffectiveTodayIso(0);
  const [serviceId, setServiceId] = useState<string>('income_certificate');
  const [caseKind, setCaseKind] = useState<'application' | 'certificate'>('application');
  const [applicationNumber, setApplicationNumber] = useState<string>('');
  const [applicantName, setApplicantName] = useState<string>('');
  const [officeName, setOfficeName] = useState<string>('');
  const [applicationDate, setApplicationDate] = useState<string>(todayIso);
  const [certificateIssueDate, setCertificateIssueDate] = useState<string>('');
  const [certificateExpiryDate, setCertificateExpiryDate] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [formError, setFormError] = useState<string>('');

  useEffect(() => {
    if (!isOpen) {
      setCameraOpen(false);
      setPreviewUrl('');
      setLastBlob(null);
      setCameraError('');
      setExtracting(false);
      setIdentifying(false);
      setIdentification(null);
      setExtractionStatus('idle');
      setExtractionNote('');
      setFormError('');
      return;
    }
    if (autoLoadSample) {
      void handleSampleReceipt();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, autoLoadSample]);

  if (!isOpen) return null;

  function applyIdentificationToForm(idResult: DocumentIdentificationResult) {
    const spec = getDocumentSpec(idResult.document_type);
    if (idResult.document_category === 'certificate') {
      setCaseKind('certificate');
      if (spec.relatedServiceId) {
        setServiceId(spec.relatedServiceId);
      }
      if (idResult.issue_date) {
        setCertificateIssueDate((prev) => prev || idResult.issue_date || '');
      }
      if (idResult.expiry_date) {
        setCertificateExpiryDate((prev) => prev || idResult.expiry_date || '');
      }
    } else if (idResult.document_category === 'application_receipt') {
      setCaseKind('application');
    }
    if (idResult.issuing_authority) {
      setOfficeName((prev) => prev || idResult.issuing_authority || '');
    }
  }

  async function extractFromBlob(blob: Blob, objectUrl: string) {
    setPreviewUrl(objectUrl);
    setLastBlob(blob);
    setExtracting(true);
    setIdentifying(true);
    setIdentification(null);
    setExtractionStatus('idle');
    setExtractionNote('');
    setFormError('');

    const identifyPromise = identifyDocumentFromBlob(blob);
    const extractPromise = (async () => {
      const { base64, mimeType } = await fileToBase64(blob);
      const res = await fetch('/api/gemini/extract-receipt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: base64, mimeType }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Extraction failed');
      }
      return data as ExtractedReceiptResult;
    })();

    const [idOutcome, extractOutcome] = await Promise.allSettled([identifyPromise, extractPromise]);

    if (idOutcome.status === 'fulfilled') {
      setIdentification(idOutcome.value);
      applyIdentificationToForm(idOutcome.value);
    }
    setIdentifying(false);

    if (extractOutcome.status === 'fulfilled') {
      const extracted = extractOutcome.value;
      if (extracted.serviceId) {
        setServiceId(extracted.serviceId);
      }
      if (extracted.documentKind === 'certificate') {
        setCaseKind('certificate');
      } else if (
        extracted.documentKind === 'receipt' &&
        !(idOutcome.status === 'fulfilled' && idOutcome.value.document_category === 'certificate')
      ) {
        setCaseKind('application');
      }
      if (extracted.applicationNumber) {
        setApplicationNumber(redactSensitiveIds(extracted.applicationNumber));
      }
      if (extracted.applicantName) {
        setApplicantName(redactSensitiveIds(extracted.applicantName));
      }
      if (extracted.officeName) {
        setOfficeName(redactSensitiveIds(extracted.officeName));
      }
      if (extracted.applicationDate) {
        setApplicationDate(extracted.applicationDate);
      }
      if (extracted.certificateIssueDate) {
        setCertificateIssueDate(extracted.certificateIssueDate);
      }
      if (extracted.certificateExpiryDate) {
        setCertificateExpiryDate(extracted.certificateExpiryDate);
      }
      setExtractionNote(redactSensitiveIds(extracted.confidenceNote || ''));
      setExtractionStatus('success');
    } else {
      setExtractionStatus('error');
      setExtractionNote(
        extractOutcome.reason instanceof Error ? extractOutcome.reason.message : t.extractionFailed
      );
    }
    setExtracting(false);
  }

  function handleChangeIdentifiedType(nextType: SupportedDocumentType) {
    if (!identification) return;
    const updated = applyDocumentTypeOverride(identification, nextType);
    setIdentification(updated);
    applyIdentificationToForm(updated);
  }

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    await extractFromBlob(file, url);
    e.target.value = '';
  }

  async function handleSampleReceipt() {
    setExtracting(true);
    setIdentifying(true);
    setExtractionStatus('idle');
    setPreviewUrl(SAMPLE_RECEIPT_URL);

    try {
      const response = await fetch(SAMPLE_RECEIPT_URL);
      const blob = await response.blob();
      await extractFromBlob(blob, SAMPLE_RECEIPT_URL);
    } catch {
      setServiceId('income_certificate');
      setCaseKind('application');
      setApplicationNumber('MH-PN-2026-40918');
      setApplicantName('Rahul V. Deshmukh');
      setOfficeName('Tehsil Office Haveli, Pune');
      setApplicationDate(todayIso);
      setExtractionStatus('success');
      setExtracting(false);
      setIdentifying(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError('');

    const cleanAppNo = redactSensitiveIds(applicationNumber).trim();
    const cleanOffice = redactSensitiveIds(officeName).trim();
    const cleanApplicant = redactSensitiveIds(applicantName).trim();
    const cleanNotes = redactSensitiveIds(notes).trim();

    if (!cleanAppNo || !cleanOffice || !applicationDate) {
      setFormError('Application number, office, and date are required.');
      return;
    }

    setSaving(true);
    try {
      await onSaveCase({
        serviceId,
        caseKind,
        status: caseKind === 'certificate' ? 'issued' : 'active',
        applicationNumber: cleanAppNo,
        applicantName: cleanApplicant || 'Citizen',
        officeName: cleanOffice,
        applicationDate,
        certificateIssueDate: caseKind === 'certificate' ? certificateIssueDate || applicationDate : '',
        certificateExpiryDate: caseKind === 'certificate' ? certificateExpiryDate : '',
        notes: cleanNotes,
      });
      onClose();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save case.');
    } finally {
      setSaving(false);
    }
  }

  function handleRouteRejection() {
    if (!lastBlob || !identification || !onRouteToRejection) return;
    onRouteToRejection({
      blob: lastBlob,
      previewUrl,
      identification,
      nonce: Date.now(),
    });
  }

  function handleRouteRenewal() {
    if (!lastBlob || !identification || !onRouteToRenewal) return;
    onRouteToRenewal({
      blob: lastBlob,
      previewUrl,
      identification,
      nonce: Date.now(),
    });
  }

  const showRejectionRoute =
    Boolean(lastBlob && identification && identification.document_category === 'rejection_letter' && onRouteToRejection);
  const showCertificateRoute =
    Boolean(lastBlob && identification && identification.document_category === 'certificate' && onRouteToRenewal);
  const showSupportingRoute = Boolean(
    lastBlob &&
      identification &&
      identification.document_type !== 'unknown' &&
      identification.document_category !== 'application_receipt' &&
      identification.document_category !== 'rejection_letter' &&
      identification.document_category !== 'certificate' &&
      onRouteToRenewal
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-case-title"
    >
      <div className="bg-white w-full md:max-w-3xl max-h-[92vh] rounded-t-3xl md:rounded-2xl border border-slate-200 flex flex-col overflow-hidden">
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-slate-200">
          <div>
            <h2 id="add-case-title" className="text-lg font-bold text-slate-900">
              {t.addCaseTitle}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">{t.addCaseSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeBtn}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 space-y-5">
          {/* Capture / Upload / Sample Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileSelect}
              className="hidden"
            />
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileSelect}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => {
                setCameraError('');
                setCameraOpen(true);
              }}
              disabled={extracting}
              className="min-h-[46px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1E3A5F] text-white text-sm font-medium hover:bg-[#162D4A] disabled:opacity-60 transition-colors"
            >
              <Camera className="w-4 h-4 shrink-0" />
              <span className="truncate">{t.takePhotoBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setCameraOpen(false);
                fileInputRef.current?.click();
              }}
              disabled={extracting}
              className="min-h-[46px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-800 text-sm font-medium hover:bg-slate-50 disabled:opacity-60 transition-colors"
            >
              <Upload className="w-4 h-4 shrink-0" />
              <span className="truncate">{t.uploadReceiptBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setCameraOpen(false);
                void handleSampleReceipt();
              }}
              disabled={extracting}
              className="min-h-[46px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 text-sm font-medium hover:bg-amber-100/70 disabled:opacity-60 transition-colors"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span className="truncate">{t.useSampleReceiptBtn}</span>
            </button>
          </div>

          {cameraError && (
            <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5">
              {cameraError}
            </p>
          )}

          <LiveCameraPanel
            isOpen={cameraOpen}
            onClose={() => setCameraOpen(false)}
            onCaptureBlob={(blob) => {
              const url = URL.createObjectURL(blob);
              void extractFromBlob(blob, url);
            }}
            onUnavailableFallback={() => {
              setCameraOpen(false);
              setCameraError(t.cameraFallbackNote);
              cameraInputRef.current?.click();
            }}
          />

          {/* Smart Document Identification + Auto-Routing */}
          {(identifying || identification) && (
            <div className="space-y-3">
              <DocumentIdentificationBanner
                identification={identification}
                identifying={identifying}
                onChangeDocumentType={handleChangeIdentifiedType}
              />

              {showRejectionRoute && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <p className="text-sm font-bold text-red-900 flex items-center gap-1.5">
                      <FileSearch className="w-4 h-4 shrink-0" />
                      <span>{t.routeRejectionTitle}</span>
                    </p>
                    <p className="text-xs text-red-800">{t.routeRejectionBody}</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleRouteRejection}
                    className="min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-700 text-white text-xs font-semibold hover:bg-red-800 shrink-0"
                  >
                    <span>{t.routeRejectionBtn}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {showSupportingRoute && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <p className="text-sm font-bold text-amber-950 flex items-center gap-1.5">
                      <RefreshCw className="w-4 h-4 shrink-0" />
                      <span>{t.routeSupportingTitle}</span>
                    </p>
                    <p className="text-xs text-amber-900">{t.routeSupportingBody}</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleRouteRenewal}
                    className="min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1E3A5F] text-white text-xs font-semibold hover:bg-[#162D4A] shrink-0"
                  >
                    <span>{t.routeSupportingBtn}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {showCertificateRoute && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <p className="text-xs font-medium text-emerald-900">{t.routeCertificateNotice}</p>
                  <button
                    type="button"
                    onClick={handleRouteRenewal}
                    className="min-h-[36px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-300 bg-white text-emerald-900 text-xs font-semibold hover:bg-emerald-100/60 shrink-0"
                  >
                    <span>{t.routeCertificateBtn}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Ephemeral Preview & Extraction Feedback */}
          {(previewUrl || extracting || extractionStatus !== 'idle') && (
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col sm:flex-row gap-4 items-start">
              {previewUrl && (
                <div className="w-full sm:w-28 h-36 rounded-lg overflow-hidden border border-slate-200 bg-white shrink-0 flex items-center justify-center">
                  <img
                    src={previewUrl}
                    alt="Temporary receipt preview"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="flex-1 space-y-2 text-sm">
                {extracting && (
                  <div className="flex items-center gap-2 text-[#1E3A5F] font-medium">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{t.extractingReceipt}</span>
                  </div>
                )}
                {!extracting && extractionStatus === 'success' && (
                  <div className="flex items-start gap-2 text-emerald-800 font-medium">
                    <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
                    <span>{t.extractionSuccess}</span>
                  </div>
                )}
                {!extracting && extractionStatus === 'error' && (
                  <div className="flex items-start gap-2 text-amber-800 font-medium">
                    <FileImage className="w-4 h-4 mt-0.5 shrink-0" />
                    <span>{t.extractionFailed}</span>
                  </div>
                )}
                {extractionNote && <p className="text-xs text-slate-600">{extractionNote}</p>}
                <p className="text-xs text-slate-500 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                  <span>{t.idRedactionNote}</span>
                </p>
              </div>
            </div>
          )}

          {/* Editable Form */}
          <form id="case-entry-form" onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t.serviceField}
                </label>
                <select
                  value={serviceId}
                  onChange={(e) => setServiceId(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
                >
                  {servicesCatalog.services.map((svc) => (
                    <option key={svc.id} value={svc.id}>
                      {getLocalizedText(svc.name, lang, svc.name.en)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t.caseKindField}
                </label>
                <select
                  value={caseKind}
                  onChange={(e) => setCaseKind(e.target.value as 'application' | 'certificate')}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
                >
                  <option value="application">{t.caseKindApplication}</option>
                  <option value="certificate">{t.caseKindCertificate}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t.applicationNumberField}
                </label>
                <input
                  type="text"
                  required
                  value={applicationNumber}
                  onChange={(e) => setApplicationNumber(redactSensitiveIds(e.target.value))}
                  placeholder="MH-PN-2026-40918"
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm font-mono-tabular text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t.applicantNameField}
                </label>
                <input
                  type="text"
                  value={applicantName}
                  onChange={(e) => setApplicantName(redactSensitiveIds(e.target.value))}
                  placeholder="Rahul V. Deshmukh"
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t.officeNameField}
                </label>
                <input
                  type="text"
                  required
                  value={officeName}
                  onChange={(e) => setOfficeName(redactSensitiveIds(e.target.value))}
                  placeholder="Tehsil Office Haveli, Pune"
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t.applicationDateField}
                </label>
                <input
                  type="date"
                  required
                  value={applicationDate}
                  onChange={(e) => setApplicationDate(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm font-mono-tabular text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
                />
              </div>

              {caseKind === 'certificate' && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {t.certificateIssueDateField}
                    </label>
                    <input
                      type="date"
                      value={certificateIssueDate}
                      onChange={(e) => setCertificateIssueDate(e.target.value)}
                      className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm font-mono-tabular text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {t.certificateExpiryDateField}
                    </label>
                    <input
                      type="date"
                      value={certificateExpiryDate}
                      onChange={(e) => setCertificateExpiryDate(e.target.value)}
                      className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm font-mono-tabular text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
                    />
                  </div>
                </>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t.notesField}
              </label>
              <textarea
                rows={2}
                maxLength={500}
                value={notes}
                onChange={(e) => setNotes(redactSensitiveIds(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
              />
            </div>

            {formError && <p className="text-sm text-red-700 font-medium">{formError}</p>}
          </form>
        </div>

        <div className="flex items-center justify-end gap-3 px-5 py-3.5 border-t border-slate-200 bg-slate-50">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-100 transition-colors"
          >
            {t.cancelBtn}
          </button>
          <button
            type="submit"
            form="case-entry-form"
            disabled={saving || extracting}
            className="min-h-[44px] px-5 py-2 rounded-xl bg-[#1E3A5F] text-white text-sm font-semibold hover:bg-[#162D4A] disabled:opacity-60 transition-colors"
          >
            {saving ? '...' : t.saveCaseBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
