import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Edit3, HelpCircle, Loader2 } from 'lucide-react';
import {
  getDocumentSpec,
  getDocumentTypeLabel,
  SUPPORTED_DOCUMENT_SPECS,
} from '../data/supportedDocuments';
import { useLocale } from '../i18n/LocaleContext';
import { DocumentIdentificationResult, SupportedDocumentType } from '../types';
import { formatFullDate } from '../utils/deadlineMath';

interface DocumentIdentificationBannerProps {
  identification: DocumentIdentificationResult | null;
  identifying?: boolean;
  onChangeDocumentType: (nextType: SupportedDocumentType) => void;
}

export function DocumentIdentificationBanner({
  identification,
  identifying = false,
  onChangeDocumentType,
}: DocumentIdentificationBannerProps) {
  const { lang, t, format } = useLocale();
  const [editing, setEditing] = useState(false);

  if (!identifying && !identification) {
    return null;
  }

  if (identifying && !identification) {
    return (
      <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 flex items-center gap-2 text-xs font-medium text-[#1E3A5F]">
        <Loader2 className="w-4 h-4 animate-spin shrink-0" />
        <span>{t.identifyingDocument}</span>
      </div>
    );
  }

  if (!identification) return null;

  const docTypeLabel = getDocumentTypeLabel(identification.document_type, lang);
  const confidenceLabel =
    identification.confidence === 'high'
      ? t.confidenceHigh
      : identification.confidence === 'medium'
      ? t.confidenceMedium
      : t.confidenceLow;

  const qualityLabel = (() => {
    switch (identification.quality) {
      case 'ok':
        return t.qualityOk;
      case 'blurry':
        return t.qualityBlurry;
      case 'cropped':
        return t.qualityCropped;
      case 'too_dark':
        return t.qualityTooDark;
      case 'partial':
        return t.qualityPartial;
    }
  })();

  const isUnknown = identification.document_type === 'unknown';
  const hasQualityIssue = identification.quality !== 'ok';

  const containerCls = hasQualityIssue
    ? 'border-red-200 bg-red-50/70'
    : isUnknown || identification.confidence === 'low'
    ? 'border-amber-200 bg-amber-50/70'
    : 'border-slate-200 bg-slate-50';

  const StatusIcon = hasQualityIssue
    ? AlertTriangle
    : isUnknown
    ? HelpCircle
    : CheckCircle2;
  const iconCls = hasQualityIssue
    ? 'text-red-700'
    : isUnknown
    ? 'text-amber-700'
    : 'text-emerald-700';

  return (
    <div className={`rounded-xl border px-3.5 py-3 space-y-2 ${containerCls}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-start gap-2 min-w-0">
          <StatusIcon className={`w-4 h-4 mt-0.5 shrink-0 ${iconCls}`} />
          <div className="text-xs sm:text-sm font-semibold text-slate-900">
            {format(t.thisLooksLike, {
              type: docTypeLabel,
              confidence: confidenceLabel,
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setEditing((v) => !v)}
          className="min-h-[32px] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-[#1E3A5F] hover:bg-slate-100 transition-colors shrink-0"
        >
          <Edit3 className="w-3.5 h-3.5" />
          <span>{t.changeDocTypeBtn}</span>
        </button>
      </div>

      {editing && (
        <div className="pt-1">
          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
            {t.selectDocTypeLabel}
          </label>
          <select
            value={identification.document_type}
            onChange={(e) => {
              const next = e.target.value as SupportedDocumentType;
              onChangeDocumentType(next);
              setEditing(false);
            }}
            className="w-full min-h-[40px] px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
          >
            {SUPPORTED_DOCUMENT_SPECS.map((spec) => (
              <option key={spec.type} value={spec.type}>
                {spec.labels[lang] || spec.labels.en}
                {lang !== 'en' && spec.type !== 'unknown' ? ` (${spec.type})` : ''}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-700">
        <span>
          <span className="text-slate-500">{t.qualityLabel}:</span>{' '}
          <strong className={hasQualityIssue ? 'text-red-800' : 'text-slate-900'}>
            {qualityLabel}
          </strong>
        </span>

        {identification.issue_date && (
          <>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">
              <span className="text-slate-500">{t.docIssueDateLabel}:</span>{' '}
              {formatFullDate(identification.issue_date, lang)}
            </span>
          </>
        )}

        {identification.expiry_date && (
          <>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">
              <span className="text-slate-500">{t.docExpiryDateLabel}:</span>{' '}
              {formatFullDate(identification.expiry_date, lang)}
            </span>
          </>
        )}

        {identification.issuing_authority && (
          <>
            <span aria-hidden="true">·</span>
            <span>
              <span className="text-slate-500">{t.docIssuingAuthorityLabel}:</span>{' '}
              {identification.issuing_authority}
            </span>
          </>
        )}
      </div>

      {identification.uncertain_fields.length > 0 && (
        <p className="text-[11px] text-slate-600">
          <span className="font-medium text-slate-700">{t.docUncertainFieldsLabel}:</span>{' '}
          {identification.uncertain_fields.join(', ')}
        </p>
      )}
    </div>
  );
}

export function applyDocumentTypeOverride(
  prev: DocumentIdentificationResult,
  nextType: SupportedDocumentType
): DocumentIdentificationResult {
  const spec = getDocumentSpec(nextType);
  return {
    ...prev,
    document_type: nextType,
    document_category: spec.category,
  };
}
