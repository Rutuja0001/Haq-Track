import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  FileSearch,
  HelpCircle,
  Loader2,
  ShieldAlert,
  Sparkles,
  Upload,
} from 'lucide-react';
import { getLocalizedText, servicesCatalog } from '../data/serviceCatalog';
import { useLocale } from '../i18n/LocaleContext';
import {
  DocumentIdentificationResult,
  RejectionAnalysisResult,
  RoutedDocumentPayload,
  SupportedDocumentType,
} from '../types';
import { fileToBase64, identifyDocumentFromBlob } from '../utils/documentValidator';
import { redactSensitiveIds } from '../utils/redact';
import {
  applyDocumentTypeOverride,
  DocumentIdentificationBanner,
} from './DocumentIdentificationBanner';
import { LiveCameraPanel } from './LiveCameraPanel';

interface RejectionReaderViewProps {
  routedDocument?: RoutedDocumentPayload | null;
  onConsumeRoutedDocument?: () => void;
}

const SAMPLE_REJECTION_TEXT =
  'Aaple Sarkar Application Rejected: Application No. MH-PN-2026-33108 for Income Certificate (Tehsil Office Haveli, Pune). Reason: Uploaded salary slip scan is blurred and illegible; signed self-declaration (Swyamghoshanapatra) not attached.';

export function RejectionReaderView({
  routedDocument = null,
  onConsumeRoutedDocument,
}: RejectionReaderViewProps) {
  const { lang, t } = useLocale();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  const [serviceId, setServiceId] = useState('income_certificate');
  const [rejectionText, setRejectionText] = useState('');
  const [imageBlob, setImageBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [identifying, setIdentifying] = useState(false);
  const [identification, setIdentification] = useState<DocumentIdentificationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<RejectionAnalysisResult | null>(null);
  const [isDemoSample, setIsDemoSample] = useState(false);

  async function identifyImage(blob: Blob) {
    setIdentifying(true);
    setIdentification(null);
    try {
      const idRes = await identifyDocumentFromBlob(blob);
      setIdentification(idRes);
    } catch {
      // Identification is assistive; analysis can still proceed
    } finally {
      setIdentifying(false);
    }
  }

  async function runAnalysis(targetServiceId: string, targetText: string, targetBlob: Blob | null) {
    setError('');
    setResult(null);

    if (!targetBlob && !targetText.trim()) {
      setError('Upload a rejection notice photo or paste the rejection text.');
      return;
    }

    setLoading(true);
    try {
      let imageBase64 = '';
      let mimeType = '';
      if (targetBlob) {
        const converted = await fileToBase64(targetBlob);
        imageBase64 = converted.base64;
        mimeType = converted.mimeType;
      }

      const res = await fetch('/api/gemini/analyze-rejection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serviceId: targetServiceId,
          rejectionText: redactSensitiveIds(targetText),
          imageBase64,
          mimeType,
          lang,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Could not analyze rejection notice.');
      }
      setResult(data as RejectionAnalysisResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyze rejection.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!routedDocument) return;
    setImageBlob(routedDocument.blob);
    setPreviewUrl(routedDocument.previewUrl);
    setIdentification(routedDocument.identification);
    setIsDemoSample(false);
    setError('');
    onConsumeRoutedDocument?.();
    void runAnalysis(serviceId, rejectionText, routedDocument.blob);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routedDocument?.nonce]);

  function acceptImageBlob(blob: Blob, url: string) {
    setImageBlob(blob);
    setPreviewUrl(url);
    setIsDemoSample(false);
    setError('');
    void identifyImage(blob);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    acceptImageBlob(file, URL.createObjectURL(file));
    e.target.value = '';
  }

  async function handleAnalyze(e: React.FormEvent) {
    e.preventDefault();
    await runAnalysis(serviceId, rejectionText, imageBlob);
  }

  async function handleTrySampleRejection() {
    setServiceId('income_certificate');
    setImageBlob(null);
    setPreviewUrl('');
    setIdentification(null);
    setRejectionText(SAMPLE_REJECTION_TEXT);
    setIsDemoSample(true);
    await runAnalysis('income_certificate', SAMPLE_REJECTION_TEXT, null);
  }

  function handleChangeDocType(nextType: SupportedDocumentType) {
    if (!identification) return;
    setIdentification(applyDocumentTypeOverride(identification, nextType));
  }

  const validityBadge = (() => {
    if (!result) return null;
    if (result.looksValidAssessment === 'likely_valid') {
      return {
        label: t.validityLikelyValid,
        cls: 'text-emerald-800 bg-emerald-50 border-emerald-200',
        Icon: CheckCircle2,
      };
    }
    if (result.looksValidAssessment === 'questionable') {
      return {
        label: t.validityQuestionable,
        cls: 'text-red-800 bg-red-50 border-red-200',
        Icon: AlertTriangle,
      };
    }
    return {
      label: t.validityUnclear,
      cls: 'text-amber-900 bg-amber-50 border-amber-200',
      Icon: HelpCircle,
    };
  })();

  return (
    <section className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <h2 className="text-xl font-bold text-slate-900">{t.rejectionTitle}</h2>
          <p className="text-sm text-slate-600">{t.rejectionSubtitle}</p>
          <p className="text-xs text-slate-500">{t.legalDisclaimer}</p>
        </div>

        <button
          type="button"
          onClick={() => void handleTrySampleRejection()}
          disabled={loading}
          className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-amber-300 bg-amber-50 text-amber-950 text-sm font-semibold hover:bg-amber-100/70 disabled:opacity-60 transition-colors shrink-0 self-start sm:self-center"
        >
          <Sparkles className="w-4 h-4 shrink-0" />
          <span>{t.trySampleRejectionBtn}</span>
          <span className="font-mono-tabular text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded bg-white text-amber-900 border border-amber-200">
            {t.demoBadge}
          </span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <form
          onSubmit={handleAnalyze}
          className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 space-y-4"
        >
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {t.rejectionServiceContext}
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

          <div className="space-y-3">
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileChange}
              className="hidden"
            />
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setCameraError('');
                  setCameraOpen(true);
                }}
                className="w-full min-h-[44px] flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-slate-900 text-white text-xs sm:text-sm font-medium hover:bg-slate-800 transition-colors"
              >
                <Camera className="w-4 h-4 shrink-0" />
                <span className="truncate">{t.takePhotoBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setCameraOpen(false);
                  fileRef.current?.click();
                }}
                className="w-full min-h-[44px] flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-xs sm:text-sm font-medium text-slate-800 hover:bg-slate-100 transition-colors"
              >
                <Upload className="w-4 h-4 shrink-0" />
                <span className="truncate">{t.uploadRejectionBtn}</span>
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
              onCaptureBlob={(blob) => acceptImageBlob(blob, URL.createObjectURL(blob))}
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

            {previewUrl && (
              <div className="rounded-xl overflow-hidden border border-slate-200 max-h-44">
                <img
                  src={previewUrl}
                  alt="Temporary rejection notice preview"
                  referrerPolicy="no-referrer"
                  className="w-full h-40 object-contain bg-slate-50"
                />
              </div>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label className="block text-xs font-semibold text-slate-700">
                {t.orPasteRejectionText}
              </label>
              {isDemoSample && (
                <span className="font-mono-tabular text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200">
                  {t.demoBadge}
                </span>
              )}
            </div>
            <textarea
              rows={4}
              value={rejectionText}
              onChange={(e) => {
                setRejectionText(redactSensitiveIds(e.target.value));
                setIsDemoSample(false);
              }}
              placeholder={t.rejectionTextPlaceholder}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
            />
          </div>

          {error && <p className="text-sm text-red-700 font-medium">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1E3A5F] text-white text-sm font-semibold hover:bg-[#162D4A] disabled:opacity-60 transition-colors"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileSearch className="w-4 h-4" />}
            <span>{loading ? t.analyzingRejection : t.analyzeRejectionBtn}</span>
          </button>
        </form>

        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 space-y-5">
          {!result && !loading && (
            <div className="py-12 text-center space-y-2 text-slate-500">
              <ShieldAlert className="w-8 h-8 mx-auto text-slate-400" />
              <p className="text-sm">{t.rejectionSubtitle}</p>
            </div>
          )}

          {loading && (
            <div className="py-12 flex flex-col items-center justify-center gap-3 text-slate-600 text-sm">
              <Loader2 className="w-6 h-6 animate-spin text-[#1E3A5F]" />
              <span>{t.analyzingRejection}</span>
            </div>
          )}

          {result && validityBadge && (
            <div className="space-y-5">
              <div className={`p-3.5 rounded-xl border flex items-center gap-2.5 text-sm font-semibold ${validityBadge.cls}`}>
                <validityBadge.Icon className="w-5 h-5 shrink-0" />
                <span>
                  {t.rejectionValidityHeading}: {validityBadge.label}
                </span>
              </div>

              <div className="space-y-1.5">
                <h3 className="text-sm font-bold text-slate-900">{t.rejectionReasonHeading}</h3>
                <p className="text-sm text-slate-700 leading-relaxed">{result.plainLanguageReason}</p>
                {result.validityExplanation && (
                  <p className="text-xs text-slate-600 pt-1">{result.validityExplanation}</p>
                )}
              </div>

              {result.nextStepsToFix.length > 0 && (
                <div className="space-y-2 pt-3 border-t border-slate-100">
                  <h3 className="text-sm font-bold text-slate-900">{t.rejectionFixHeading}</h3>
                  <ul className="space-y-2">
                    {result.nextStepsToFix.map((step, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                        <span className="font-mono-tabular text-xs font-semibold text-[#1E3A5F] mt-0.5">
                          {idx + 1}.
                        </span>
                        <span>{step}</span>
                      </li>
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
