import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  Camera,
  CheckCircle2,
  ExternalLink,
  FileCheck2,
  Loader2,
  ShieldAlert,
  Sparkles,
  Upload,
} from 'lucide-react';
import { getLocalizedText, getServiceById, servicesCatalog } from '../data/serviceCatalog';
import { getDocumentSpec, getDocumentTypeLabel } from '../data/supportedDocuments';
import { useLocale } from '../i18n/LocaleContext';
import {
  DocumentIdentificationResult,
  HaqCase,
  RoutedDocumentPayload,
  SupportedDocumentType,
} from '../types';
import { calculateCertificateExpiry } from '../utils/deadlineMath';
import {
  DocumentValidationReport,
  identifyDocumentFromBlob,
  matchSupportedTypeToChecklist,
  validateUploadedDocumentAgainstService,
} from '../utils/documentValidator';
import {
  applyDocumentTypeOverride,
  DocumentIdentificationBanner,
} from './DocumentIdentificationBanner';
import { LiveCameraPanel } from './LiveCameraPanel';

interface RenewalAssistantViewProps {
  cases: HaqCase[];
  effectiveTodayIso: string;
  selectedCaseId?: string | null;
  routedDocument?: RoutedDocumentPayload | null;
  onConsumeRoutedDocument?: () => void;
}

const SAMPLE_DOC_URL = '/src/assets/images/sample_address_proof_1796278379396.jpg';

export function RenewalAssistantView({
  cases,
  effectiveTodayIso,
  selectedCaseId,
  routedDocument = null,
  onConsumeRoutedDocument,
}: RenewalAssistantViewProps) {
  const { lang, t, format } = useLocale();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  const certificateCases = useMemo(
    () => cases.filter((c) => c.caseKind === 'certificate' || c.status === 'issued'),
    [cases]
  );

  const [activeCertId, setActiveCertId] = useState<string>(
    selectedCaseId || certificateCases[0]?.id || ''
  );

  const activeCert =
    certificateCases.find((c) => c.id === activeCertId) || certificateCases[0] || null;
  const [fallbackServiceId, setFallbackServiceId] = useState<string>('income_certificate');
  const activeServiceId = activeCert ? activeCert.serviceId : fallbackServiceId;
  const service = getServiceById(activeServiceId) || servicesCatalog.services[0];

  const [verifiedDocIds, setVerifiedDocIds] = useState<Record<string, string[]>>({});
  const [selectedDocTarget, setSelectedDocTarget] = useState<string>('');
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [checking, setChecking] = useState(false);
  const [identifying, setIdentifying] = useState(false);
  const [identification, setIdentification] = useState<DocumentIdentificationResult | null>(null);
  const [checkError, setCheckError] = useState('');
  const [lastReport, setLastReport] = useState<DocumentValidationReport | null>(null);
  const [docPreviewUrl, setDocPreviewUrl] = useState('');
  const [isDemoDocCheck, setIsDemoDocCheck] = useState(false);

  const checkedList = verifiedDocIds[service.id] || [];
  const missingCount = service.requiredDocuments.filter((d) => !checkedList.includes(d.id)).length;

  const expiryCalc = activeCert
    ? calculateCertificateExpiry(
        activeCert.certificateIssueDate || activeCert.applicationDate,
        service.validityDays,
        activeCert.certificateExpiryDate,
        effectiveTodayIso
      )
    : null;

  async function runDocumentCheck(
    blob: Blob,
    preview: string,
    targetDocId?: string,
    demoFlag = false,
    existingId?: DocumentIdentificationResult,
    overrideServiceId?: string
  ) {
    const targetSvcId = overrideServiceId || service.id;
    const targetCheckedList = verifiedDocIds[targetSvcId] || [];

    setDocPreviewUrl(preview);
    setIsDemoDocCheck(demoFlag);
    setChecking(true);
    setIdentifying(!existingId);
    if (existingId) {
      setIdentification(existingId);
    } else {
      setIdentification(null);
    }
    setCheckError('');
    setLastReport(null);

    try {
      const checkPromise = validateUploadedDocumentAgainstService({
        file: blob,
        serviceId: targetSvcId,
        lang,
        expectedDocId: targetDocId || undefined,
        alreadyVerifiedDocIds: targetCheckedList,
      });
      const idPromise = existingId
        ? Promise.resolve(existingId)
        : identifyDocumentFromBlob(blob);

      const [checkOutcome, idOutcome] = await Promise.allSettled([checkPromise, idPromise]);

      if (idOutcome.status === 'fulfilled') {
        setIdentification(idOutcome.value);
      }
      setIdentifying(false);

      if (checkOutcome.status === 'rejected') {
        throw checkOutcome.reason;
      }

      const report = checkOutcome.value;
      setLastReport(report);
      if (
        report.result.matchesRequirement &&
        report.result.matchedRequiredDocId &&
        !report.hasBlurryWarning
      ) {
        const matchedId = report.result.matchedRequiredDocId;
        setVerifiedDocIds((prev) => {
          const existing = prev[targetSvcId] || [];
          if (existing.includes(matchedId)) return prev;
          return { ...prev, [targetSvcId]: [...existing, matchedId] };
        });
      }
    } catch (err) {
      setCheckError(err instanceof Error ? err.message : 'Unable to check supporting document.');
      setIdentifying(false);
    } finally {
      setChecking(false);
    }
  }

  useEffect(() => {
    if (!routedDocument) return;
    const spec = getDocumentSpec(routedDocument.identification.document_type);
    let nextSvcId = service.id;
    if (spec.relatedServiceId) {
      const matchingCert = certificateCases.find((c) => c.serviceId === spec.relatedServiceId);
      if (matchingCert) {
        setActiveCertId(matchingCert.id);
      } else {
        setFallbackServiceId(spec.relatedServiceId);
      }
      nextSvcId = spec.relatedServiceId;
    }

    const guessedChecklistId = matchSupportedTypeToChecklist(
      routedDocument.identification.document_type,
      nextSvcId
    );
    onConsumeRoutedDocument?.();
    void runDocumentCheck(
      routedDocument.blob,
      routedDocument.previewUrl,
      guessedChecklistId || undefined,
      false,
      routedDocument.identification,
      nextSvcId
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routedDocument?.nonce]);

  function handleChangeDocType(nextType: SupportedDocumentType) {
    if (!identification) return;
    const updated = applyDocumentTypeOverride(identification, nextType);
    setIdentification(updated);

    if (lastReport) {
      const matchedId = matchSupportedTypeToChecklist(
        nextType,
        service.id,
        selectedDocTarget || undefined
      );
      const isQualityOk = !lastReport.hasBlurryWarning && updated.quality === 'ok';
      const matchesRequirement = Boolean(matchedId && isQualityOk);

      setLastReport((prev) =>
        prev
          ? {
              ...prev,
              result: {
                ...prev.result,
                detectedDocumentType: getDocumentTypeLabel(nextType, lang),
                matchedRequiredDocId: matchedId,
                matchesRequirement,
                mismatchReason: matchedId ? '' : prev.result.mismatchReason,
              },
            }
          : null
      );

      if (matchesRequirement && matchedId) {
        setVerifiedDocIds((prev) => {
          const existing = prev[service.id] || [];
          if (existing.includes(matchedId)) return prev;
          return { ...prev, [service.id]: [...existing, matchedId] };
        });
      }
    }
  }

  async function handleSupportingDocSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    await runDocumentCheck(file, URL.createObjectURL(file), selectedDocTarget, false);
    e.target.value = '';
  }

  async function handleSampleDocumentPhoto() {
    setSelectedDocTarget('address_proof');
    setChecking(true);
    setIdentifying(true);
    setCheckError('');
    try {
      const response = await fetch(SAMPLE_DOC_URL);
      if (!response.ok) {
        throw new Error('Could not load sample document photo.');
      }
      const blob = await response.blob();
      await runDocumentCheck(blob, SAMPLE_DOC_URL, 'address_proof', true);
    } catch (err) {
      setCheckError(err instanceof Error ? err.message : 'Could not load sample document photo.');
      setChecking(false);
      setIdentifying(false);
    }
  }

  return (
    <section className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">{t.renewalTitle}</h2>
          <p className="text-sm text-slate-600 mt-1">{t.renewalSubtitle}</p>
        </div>
        {service.portalUrl && (
          <a
            href={service.portalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1E3A5F] text-white text-sm font-semibold hover:bg-[#162D4A] shrink-0 whitespace-nowrap"
          >
            <span>{t.officialPortalLink}</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        )}
      </div>

      {/* Certificate Picker & Countdown */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
        {certificateCases.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t.selectCertificateLabel}
              </label>
              <select
                value={activeCert?.id || ''}
                onChange={(e) => {
                  setActiveCertId(e.target.value);
                  setLastReport(null);
                  setIdentification(null);
                }}
                className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
              >
                {certificateCases.map((cert) => {
                  const svc = getServiceById(cert.serviceId);
                  const svcName = svc ? getLocalizedText(svc.name, lang, svc.name.en) : cert.serviceId;
                  return (
                    <option key={cert.id} value={cert.id}>
                      {svcName} — {cert.applicationNumber} ({cert.officeName})
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-sm font-medium text-slate-700">
                <CalendarClock className="w-5 h-5 text-[#1E3A5F] shrink-0" />
                <span>{t.expiryCountdownLabel}</span>
              </div>
              {expiryCalc ? (
                <span
                  className={`font-mono-tabular text-sm font-bold ${
                    expiryCalc.isExpired || expiryCalc.daysUntilExpiry <= 7
                      ? 'text-red-700'
                      : expiryCalc.daysUntilExpiry <= 30
                      ? 'text-amber-800'
                      : 'text-emerald-800'
                  }`}
                >
                  {expiryCalc.isExpired
                    ? format(t.expiredDaysAgo, {
                        days: Math.abs(expiryCalc.daysUntilExpiry),
                        date: expiryCalc.expiryDateFormatted,
                      })
                    : format(t.expiresInDays, {
                        days: expiryCalc.daysUntilExpiry,
                        date: expiryCalc.expiryDateFormatted,
                      })}
                </span>
              ) : (
                <span className="text-xs font-medium text-slate-600">{t.verifyPortal}</span>
              )}
            </div>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm text-slate-600">{t.noCertificatesNotice}</p>
            <select
              value={fallbackServiceId}
              onChange={(e) => setFallbackServiceId(e.target.value)}
              className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm text-slate-900"
            >
              {servicesCatalog.services.map((s) => (
                <option key={s.id} value={s.id}>
                  {getLocalizedText(s.name, lang, s.name.en)}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Checklist + Supporting Doc Quality Validator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-bold text-slate-900">{t.requiredChecklistTitle}</h3>
            <span
              className={`text-xs font-semibold ${
                missingCount === 0 ? 'text-emerald-800' : 'text-amber-800'
              }`}
            >
              {missingCount === 0
                ? t.allDocsCheckedOk
                : format(t.missingDocsSummary, { count: missingCount })}
            </span>
          </div>

          <ul className="divide-y divide-slate-100">
            {service.requiredDocuments.map((docSpec) => {
              const isChecked = checkedList.includes(docSpec.id);
              return (
                <li key={docSpec.id} className="py-3 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    {isChecked ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                    )}
                    <span className="text-sm text-slate-800">
                      {getLocalizedText(docSpec.name, lang, docSpec.name.en)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDocTarget(docSpec.id);
                      fileRef.current?.click();
                    }}
                    className="min-h-[36px] px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-medium text-[#1E3A5F] hover:bg-slate-50 shrink-0"
                  >
                    {t.uploadSupportingDocBtn}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">{t.checkSupportingDocTitle}</h3>
            <p className="text-xs text-slate-600 mt-1">{t.checkSupportingDocSubtitle}</p>
          </div>

          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleSupportingDocSelect}
            className="hidden"
          />
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleSupportingDocSelect}
            className="hidden"
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => {
                setSelectedDocTarget('');
                setCameraError('');
                setCameraOpen(true);
              }}
              disabled={checking}
              className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-slate-900 text-white text-xs sm:text-sm font-semibold hover:bg-slate-800 disabled:opacity-60 transition-colors"
            >
              <Camera className="w-4 h-4 shrink-0" />
              <span className="truncate">{t.takePhotoBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedDocTarget('');
                setCameraOpen(false);
                fileRef.current?.click();
              }}
              disabled={checking}
              className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-[#1E3A5F] text-white text-xs sm:text-sm font-semibold hover:bg-[#162D4A] disabled:opacity-60 transition-colors"
            >
              {checking ? <Loader2 className="w-4 h-4 animate-spin shrink-0" /> : <Upload className="w-4 h-4 shrink-0" />}
              <span className="truncate">{checking ? t.checkingDocument : t.uploadSupportingDocBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setCameraOpen(false);
                void handleSampleDocumentPhoto();
              }}
              disabled={checking}
              className="w-full min-h-[46px] inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-amber-300 bg-amber-50 text-amber-950 text-xs sm:text-sm font-semibold hover:bg-amber-100/70 disabled:opacity-60 transition-colors"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span className="truncate">{t.useSampleDocPhotoBtn}</span>
              <span className="font-mono-tabular text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded bg-white text-amber-900 border border-amber-200 shrink-0">
                {t.demoBadge}
              </span>
            </button>
          </div>

          {cameraError && (
            <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
              {cameraError}
            </p>
          )}

          <LiveCameraPanel
            isOpen={cameraOpen}
            onClose={() => setCameraOpen(false)}
            onCaptureBlob={(blob) =>
              void runDocumentCheck(blob, URL.createObjectURL(blob), selectedDocTarget, false)
            }
            onUnavailableFallback={() => {
              setCameraOpen(false);
              setCameraError(t.cameraFallbackNote);
              cameraInputRef.current?.click();
            }}
          />

          <DocumentIdentificationBanner
            identification={identification}
            identifying={identifying}
            onChangeDocumentType={handleChangeDocType}
          />

          {docPreviewUrl && (
            <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-50 max-h-48 flex items-center justify-center">
              {isDemoDocCheck && (
                <span className="absolute top-2 right-2 font-mono-tabular text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200">
                  {t.demoBadge}
                </span>
              )}
              <img
                src={docPreviewUrl}
                alt="Temporary supporting document preview"
                referrerPolicy="no-referrer"
                className="max-h-48 object-contain"
              />
            </div>
          )}

          {checkError && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800">
              {checkError}
            </div>
          )}

          {lastReport && (
            <div className="space-y-3 pt-2 border-t border-slate-100">
              {lastReport.hasBlurryWarning ? (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2.5 text-sm font-semibold text-red-800">
                  <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
                  <span>{t.docStatusBlurry}</span>
                </div>
              ) : lastReport.result.matchesRequirement ? (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-2.5 text-sm font-semibold text-emerald-800">
                  <FileCheck2 className="w-5 h-5 shrink-0 mt-0.5" />
                  <span>{t.docStatusClearValid}</span>
                </div>
              ) : (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-sm font-semibold text-amber-900">
                  <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                  <span>{t.docStatusMismatch}</span>
                </div>
              )}

              <dl className="space-y-2 text-xs">
                <div>
                  <dt className="text-slate-500">{t.docDetectedTypeLabel}</dt>
                  <dd className="font-semibold text-slate-900">{lastReport.result.detectedDocumentType}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">{t.docClarityLabel}</dt>
                  <dd className="text-slate-700">{lastReport.result.clarityAssessment}</dd>
                </div>
                {lastReport.result.mismatchReason && (
                  <div>
                    <dd className="text-amber-900 font-medium">{lastReport.result.mismatchReason}</dd>
                  </div>
                )}
              </dl>

              {lastReport.result.suggestions.length > 0 && (
                <div className="space-y-1">
                  <span className="text-xs font-semibold text-slate-700">{t.docSuggestionsLabel}</span>
                  <ul className="list-disc list-inside text-xs text-slate-600 space-y-1">
                    {lastReport.result.suggestions.map((s, idx) => (
                      <li key={idx}>{s}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
