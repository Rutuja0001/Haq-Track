import React from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { getLocalizedText, getServiceById } from '../data/serviceCatalog';
import { useLocale } from '../i18n/LocaleContext';
import { HaqCase } from '../types';
import { calculateCaseDeadline, calculateCertificateExpiry } from '../utils/deadlineMath';

interface CaseCardProps {
  item: HaqCase;
  effectiveTodayIso: string;
  onDraftAppeal: (item: HaqCase) => void;
  onOpenRenewal: (item: HaqCase) => void;
  onMarkIssued: (item: HaqCase) => void;
  onDelete: (item: HaqCase) => void;
}

export function CaseCard({
  item,
  effectiveTodayIso,
  onDraftAppeal,
  onOpenRenewal,
  onMarkIssued,
  onDelete,
}: CaseCardProps) {
  const { lang, t, format } = useLocale();
  const service = getServiceById(item.serviceId);

  const serviceName = service ? getLocalizedText(service.name, lang, service.name.en) : item.serviceId;
  const designatedOfficer = service?.designatedOfficer
    ? getLocalizedText(service.designatedOfficer, lang, t.verifyPortal)
    : t.verifyPortal;
  const firstAppellate = service?.firstAppellateAuthority
    ? getLocalizedText(service.firstAppellateAuthority, lang, t.verifyPortal)
    : t.verifyPortal;
  const secondAppellate = service?.secondAppellateAuthority
    ? getLocalizedText(service.secondAppellateAuthority, lang, t.verifyPortal)
    : t.verifyPortal;
  const feeDisplay =
    service && typeof service.feeInr === 'number' ? `₹${service.feeInr}` : t.verifyPortal;
  const validityDisplay = service?.validityLabel
    ? getLocalizedText(service.validityLabel, lang, t.verifyPortal)
    : t.verifyPortal;

  const isIssued = item.caseKind === 'certificate' || item.status === 'issued';
  const deadlineCalc =
    !isIssued && service
      ? calculateCaseDeadline(item.applicationDate, service.deadlineDays, effectiveTodayIso, false)
      : null;

  const expiryCalc =
    isIssued && service
      ? calculateCertificateExpiry(
          item.certificateIssueDate || item.applicationDate,
          service.validityDays,
          item.certificateExpiryDate,
          effectiveTodayIso
        )
      : null;

  const statusMeta = (() => {
    if (isIssued) {
      return {
        label: t.statusCompleted,
        textClass: 'text-emerald-800',
        barClass: 'bg-emerald-600',
        Icon: CheckCircle2,
      };
    }
    if (!deadlineCalc) {
      return {
        label: t.noDeadlineNotice,
        textClass: 'text-slate-700',
        barClass: 'bg-slate-400',
        Icon: Clock,
      };
    }
    switch (deadlineCalc.status) {
      case 'overdue':
        return {
          label: t.statusOverdue,
          textClass: 'text-red-700',
          barClass: 'bg-red-600',
          Icon: AlertCircle,
        };
      case 'due_today':
        return {
          label: t.statusDueToday,
          textClass: 'text-amber-800',
          barClass: 'bg-amber-600',
          Icon: AlertTriangle,
        };
      case 'due_soon':
        return {
          label: t.statusDueSoon,
          textClass: 'text-amber-800',
          barClass: 'bg-amber-500',
          Icon: Clock,
        };
      default:
        return {
          label: t.statusOnTrack,
          textClass: 'text-emerald-800',
          barClass: 'bg-[#1E3A5F]',
          Icon: CheckCircle2,
        };
    }
  })();

  const StatusIcon = statusMeta.Icon;

  return (
    <article className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4">
      <div className="space-y-4">
        {/* Header Row */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-mono-tabular font-medium text-slate-700">
                {item.applicationNumber}
              </span>
              <span aria-hidden="true">·</span>
              <span>{item.officeName}</span>
              {item.isDemo && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular text-[11px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200">
                    {t.demoBadge}
                  </span>
                </>
              )}
            </div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
              {serviceName}
            </h3>
            <p className="text-xs text-slate-500">
              {item.applicantName}
              {item.notes ? ` · ${item.notes}` : ''}
            </p>
          </div>

          <div className={`flex items-center gap-1.5 text-xs font-semibold shrink-0 ${statusMeta.textClass}`}>
            <StatusIcon className="w-4 h-4 shrink-0" />
            <span className="whitespace-nowrap">{statusMeta.label}</span>
          </div>
        </div>

        {/* Timeline or Expiry Progress */}
        {!isIssued && deadlineCalc && (
          <div className="space-y-2 pt-1">
            <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
              <span className="font-mono-tabular font-semibold text-slate-900">
                {format(t.dayXofY, {
                  x: deadlineCalc.daysElapsed,
                  y: deadlineCalc.totalDays,
                  date: deadlineCalc.dueDateFormatted,
                })}
              </span>
              <span className={`font-mono-tabular text-xs font-semibold ${statusMeta.textClass}`}>
                {deadlineCalc.daysRemaining < 0
                  ? format(t.overdueByDays, { days: deadlineCalc.overdueDays })
                  : format(t.daysLeftLabel, { days: deadlineCalc.daysRemaining })}
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-200 ${statusMeta.barClass}`}
                style={{ width: `${deadlineCalc.progressPercent}%` }}
              />
            </div>
          </div>
        )}

        {isIssued && (
          <div className="py-2.5 px-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-slate-700 font-medium">
              <CalendarClock className="w-4 h-4 text-[#1E3A5F] shrink-0" />
              <span>{t.expiryCountdownLabel}:</span>
            </div>
            {expiryCalc ? (
              <span
                className={`font-mono-tabular font-semibold ${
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
              <span className="text-slate-600">{t.verifyPortal}</span>
            )}
          </div>
        )}

        {/* Legal Facts Grid (strictly from services.json) */}
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 pt-2 border-t border-slate-100 text-xs">
          <div>
            <dt className="text-slate-500">{t.authorityLabel}</dt>
            <dd className="font-medium text-slate-800">{designatedOfficer}</dd>
          </div>
          <div>
            <dt className="text-slate-500">{t.firstAppellateLabel}</dt>
            <dd className="font-medium text-slate-800">{firstAppellate}</dd>
          </div>
          <div>
            <dt className="text-slate-500">{t.secondAppellateLabel}</dt>
            <dd className="font-medium text-slate-800">{secondAppellate}</dd>
          </div>
          <div>
            <dt className="text-slate-500">
              {t.feeLabel} · {t.validityLabel}
            </dt>
            <dd className="font-medium text-slate-800">
              {feeDisplay} · {validityDisplay}
            </dd>
          </div>
        </dl>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
        <div className="flex flex-wrap items-center gap-2">
          {!isIssued && deadlineCalc?.status === 'overdue' && (
            <button
              type="button"
              onClick={() => onDraftAppeal(item)}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-700 text-white text-xs font-semibold hover:bg-red-800 transition-colors whitespace-nowrap"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{t.draftAppealBtn}</span>
            </button>
          )}

          {isIssued ? (
            <button
              type="button"
              onClick={() => onOpenRenewal(item)}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1E3A5F] text-white text-xs font-semibold hover:bg-[#162D4A] transition-colors whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{t.openRenewalBtn}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onMarkIssued(item)}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-medium hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{t.markIssuedBtn}</span>
            </button>
          )}

          {service?.portalUrl && (
            <a
              href={service.portalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[40px] inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-medium text-[#1E3A5F] hover:bg-slate-100 transition-colors whitespace-nowrap"
            >
              <span>{t.officialPortalLink}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>

        <button
          type="button"
          onClick={() => onDelete(item)}
          aria-label={t.deleteCaseBtn}
          className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl text-slate-400 hover:text-red-700 hover:bg-red-50 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </article>
  );
}
