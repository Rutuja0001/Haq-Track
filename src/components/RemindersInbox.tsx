import React from 'react';
import { AlertCircle, AlertTriangle, Bell, CalendarClock, ChevronRight, Info } from 'lucide-react';
import { getLocalizedText, getServiceById } from '../data/serviceCatalog';
import { useLocale } from '../i18n/LocaleContext';
import { GeneratedReminder } from '../utils/deadlineMath';

interface RemindersInboxProps {
  reminders: GeneratedReminder[];
  onSelectCase: (caseId: string, category: 'deadline' | 'expiry') => void;
}

export function RemindersInbox({ reminders, onSelectCase }: RemindersInboxProps) {
  const { lang, t, format } = useLocale();

  function getReminderMessage(reminder: GeneratedReminder): string {
    switch (reminder.type) {
      case 'deadline_7d':
        return format(t.reminderDeadline7d, { date: reminder.targetDateFormatted });
      case 'deadline_2d':
        return format(t.reminderDeadline2d, { date: reminder.targetDateFormatted });
      case 'deadline_0d':
        return format(t.reminderDeadline0d, { date: reminder.targetDateFormatted });
      case 'deadline_overdue_1d':
        return format(t.reminderDeadlineOverdue1d, { date: reminder.targetDateFormatted });
      case 'expiry_30d':
        return format(t.reminderExpiry30d, { date: reminder.targetDateFormatted });
      case 'expiry_7d':
        return format(t.reminderExpiry7d, { date: reminder.targetDateFormatted });
      case 'expiry_1d':
        return format(t.reminderExpiry1d, { date: reminder.targetDateFormatted });
    }
  }

  return (
    <section className="space-y-5">
      <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">{t.inboxTitle}</h2>
          <p className="text-sm text-slate-600 mt-1">{t.inboxSubtitle}</p>
        </div>
        <div className="text-xs font-mono-tabular font-semibold text-[#1E3A5F] bg-slate-100 px-3 py-2 rounded-xl shrink-0">
          {format(t.inboxBannerTitle, { count: reminders.length })}
        </div>
      </div>

      {reminders.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-2">
          <Bell className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="text-sm text-slate-600 max-w-lg mx-auto">{t.inboxEmpty}</p>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-100 overflow-hidden">
          {reminders.map((rem) => {
            const svc = getServiceById(rem.serviceId);
            const svcName = svc ? getLocalizedText(svc.name, lang, svc.name.en) : rem.serviceId;
            const UrgencyIcon =
              rem.urgency === 'critical'
                ? AlertCircle
                : rem.urgency === 'warning'
                ? AlertTriangle
                : rem.category === 'expiry'
                ? CalendarClock
                : Info;

            const iconColor =
              rem.urgency === 'critical'
                ? 'text-red-700 bg-red-50'
                : rem.urgency === 'warning'
                ? 'text-amber-800 bg-amber-50'
                : 'text-[#1E3A5F] bg-slate-100';

            return (
              <button
                key={rem.id}
                type="button"
                onClick={() => onSelectCase(rem.caseId, rem.category)}
                className="w-full text-left px-5 py-4 hover:bg-slate-50 transition-colors flex items-center justify-between gap-4 min-h-[64px]"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconColor}`}>
                    <UrgencyIcon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-semibold text-slate-900">{svcName}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">{rem.applicationNumber}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{rem.officeName}</span>
                    </div>
                    <p className="text-sm text-slate-800 font-medium">{getReminderMessage(rem)}</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E3A5F] shrink-0">
                  <span className="hidden sm:inline">{t.viewCaseBtn}</span>
                  <ChevronRight className="w-4 h-4" />
                </span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
