import React from 'react';
import { AlertTriangle, CalendarClock } from 'lucide-react';
import {
  SIMULATED_OFFICE_DELIVERY,
  SIMULATED_REJECTION_REASONS,
  SimulatedRejectionReason,
} from '../data/demoCases';
import { getLocalizedText, getServiceById } from '../data/serviceCatalog';
import { useLocale } from '../i18n/LocaleContext';
import { HaqCase } from '../types';
import { calculateCertificateExpiry } from '../utils/deadlineMath';

interface DashboardViewProps {
  cases: HaqCase[];
  effectiveTodayIso: string;
  onOpenRenewal: (item: HaqCase) => void;
}

export function DashboardView({ cases, effectiveTodayIso, onOpenRenewal }: DashboardViewProps) {
  const { lang, t, format } = useLocale();

  const reasonLabels: Record<SimulatedRejectionReason['reasonKey'], string> = {
    blurry_scan: t.reasonBlurryScan,
    unsigned_self_declaration: t.reasonUnsignedSelfDecl,
    incomplete_income: t.reasonIncompleteIncome,
    address_mismatch: t.reasonAddressMismatch,
    missing_vanshavali: t.reasonMissingVanshavali,
  };

  const upcomingRenewals = cases
    .filter((c) => c.caseKind === 'certificate' || c.status === 'issued')
    .map((c) => {
      const svc = getServiceById(c.serviceId);
      const expiry = svc
        ? calculateCertificateExpiry(
            c.certificateIssueDate || c.applicationDate,
            svc.validityDays,
            c.certificateExpiryDate,
            effectiveTodayIso
          )
        : null;
      return { item: c, svc, expiry };
    })
    .filter((entry) => entry.expiry !== null)
    .sort((a, b) => (a.expiry!.daysUntilExpiry > b.expiry!.daysUntilExpiry ? 1 : -1));

  return (
    <section className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-slate-900">{t.dashboardTitle}</h2>
            <p className="text-sm text-slate-600 mt-0.5">{t.dashboardSubtitle}</p>
          </div>
          <span className="font-mono-tabular text-xs font-bold uppercase tracking-wide px-2.5 py-1 rounded-md bg-amber-50 text-amber-900 border border-amber-200">
            {t.simulatedBadge}
          </span>
        </div>

        <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200 flex items-center gap-2.5 text-xs font-medium text-amber-950">
          <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
          <span>{t.simulatedBanner}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* On-time delivery by office (Simulated) */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-bold text-slate-900">{t.officeDeliveryTitle}</h3>
            <span className="font-mono-tabular text-[11px] font-semibold uppercase px-1.5 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200">
              {t.simulatedBadge}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500">
                  <th className="py-2.5 pr-3 font-semibold">{t.officeCol}</th>
                  <th className="py-2.5 px-3 font-semibold text-right">{t.onTimeCol}</th>
                  <th className="py-2.5 pl-3 font-semibold text-right">{t.medianDaysCol}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {SIMULATED_OFFICE_DELIVERY.map((row) => (
                  <tr key={row.office} className="hover:bg-slate-50">
                    <td className="py-3 pr-3">
                      <div className="font-medium text-slate-900">{row.office}</div>
                      <div className="text-xs text-slate-500">{row.district}</div>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <div className="inline-flex items-center gap-2 justify-end">
                        <div className="w-20 h-2 bg-slate-100 rounded-full overflow-hidden hidden sm:block">
                          <div
                            className={`h-full rounded-full ${
                              row.onTimePercent >= 80
                                ? 'bg-emerald-600'
                                : row.onTimePercent >= 70
                                ? 'bg-amber-500'
                                : 'bg-red-600'
                            }`}
                            style={{ width: `${row.onTimePercent}%` }}
                          />
                        </div>
                        <span className="font-mono-tabular font-semibold text-slate-900">
                          {row.onTimePercent}%
                        </span>
                      </div>
                    </td>
                    <td className="py-3 pl-3 text-right font-mono-tabular text-slate-700">
                      {row.medianDays}d
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top rejection reasons (Simulated) */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-bold text-slate-900">{t.topRejectionTitle}</h3>
            <span className="font-mono-tabular text-[11px] font-semibold uppercase px-1.5 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200">
              {t.simulatedBadge}
            </span>
          </div>

          <div className="space-y-3.5">
            {SIMULATED_REJECTION_REASONS.map((item) => (
              <div key={item.reasonKey} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-slate-800">{reasonLabels[item.reasonKey]}</span>
                  <span className="font-mono-tabular font-semibold text-slate-900">
                    {item.countPercent}%
                  </span>
                </div>
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#1E3A5F] rounded-full"
                    style={{ width: `${item.countPercent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Upcoming Renewals (Computed deterministically from tracked cases) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-bold text-slate-900">{t.upcomingRenewalsTitle}</h3>
          <CalendarClock className="w-4 h-4 text-slate-400" />
        </div>

        {upcomingRenewals.length === 0 ? (
          <p className="text-sm text-slate-500">{t.noCertificatesNotice}</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {upcomingRenewals.map(({ item, svc, expiry }) => (
              <div
                key={item.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                    <span>{svc ? getLocalizedText(svc.name, lang, svc.name.en) : item.serviceId}</span>
                    {item.isDemo && (
                      <span className="font-mono-tabular text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200">
                        {t.demoBadge}
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-500 font-mono-tabular">
                    {item.applicationNumber} · {item.officeName}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`font-mono-tabular text-xs font-semibold ${
                      expiry!.daysUntilExpiry <= 7
                        ? 'text-red-700'
                        : expiry!.daysUntilExpiry <= 30
                        ? 'text-amber-800'
                        : 'text-emerald-800'
                    }`}
                  >
                    {expiry!.isExpired
                      ? format(t.expiredDaysAgo, {
                          days: Math.abs(expiry!.daysUntilExpiry),
                          date: expiry!.expiryDateFormatted,
                        })
                      : format(t.expiresInDays, {
                          days: expiry!.daysUntilExpiry,
                          date: expiry!.expiryDateFormatted,
                        })}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenRenewal(item)}
                    className="min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-[#1E3A5F] hover:bg-slate-50 whitespace-nowrap"
                  >
                    {t.openRenewalBtn}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
