export type DeadlineStatus = 'on_track' | 'due_soon' | 'due_today' | 'overdue' | 'completed';

export interface DeadlineCalculation {
  applicationDateIso: string;
  dueDateIso: string;
  dueDateFormatted: string;
  totalDays: number;
  daysElapsed: number;
  daysRemaining: number;
  overdueDays: number;
  progressPercent: number;
  status: DeadlineStatus;
}

export interface ExpiryCalculation {
  issueDateIso: string;
  expiryDateIso: string;
  expiryDateFormatted: string;
  daysUntilExpiry: number;
  isExpired: boolean;
}

export type ReminderType =
  | 'deadline_7d'
  | 'deadline_2d'
  | 'deadline_0d'
  | 'deadline_overdue_1d'
  | 'expiry_30d'
  | 'expiry_7d'
  | 'expiry_1d';

export interface GeneratedReminder {
  id: string;
  caseId: string;
  applicationNumber: string;
  serviceId: string;
  officeName: string;
  type: ReminderType;
  category: 'deadline' | 'expiry';
  daysValue: number;
  targetDateFormatted: string;
  urgency: 'info' | 'warning' | 'critical';
}

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_HI = ['जन', 'फर', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुल', 'अग', 'सित', 'अक्टू', 'नव', 'दिस'];
const MONTHS_MR = ['जाने', 'फेब्रु', 'मार्च', 'एप्रिल', 'मे', 'जून', 'जुलै', 'ऑग', 'सप्टें', 'ऑक्टो', 'नोव्हें', 'डिसें'];
const DEVANAGARI_DIGITS = ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'];

function toLocalizedDigits(text: string, lang: 'en' | 'hi' | 'mr'): string {
  if (lang !== 'mr') return text;
  return text.replace(/\d/g, (d) => DEVANAGARI_DIGITS[Number(d)] || d);
}

/**
 * Parses YYYY-MM-DD strictly as a UTC midnight date to eliminate timezone drift.
 */
export function parseIsoDate(isoDate: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) {
    const now = new Date();
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  }
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  return new Date(Date.UTC(year, month, day));
}

export function toIsoDate(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatShortDate(isoDate: string, lang: 'en' | 'hi' | 'mr' = 'en'): string {
  const dt = parseIsoDate(isoDate);
  const day = String(dt.getUTCDate()).padStart(2, '0');
  const months = lang === 'hi' ? MONTHS_HI : lang === 'mr' ? MONTHS_MR : MONTHS_SHORT;
  const mon = months[dt.getUTCMonth()];
  return toLocalizedDigits(`${day} ${mon}`, lang);
}

export function formatFullDate(isoDate: string, lang: 'en' | 'hi' | 'mr' = 'en'): string {
  const dt = parseIsoDate(isoDate);
  const day = String(dt.getUTCDate()).padStart(2, '0');
  const months = lang === 'hi' ? MONTHS_HI : lang === 'mr' ? MONTHS_MR : MONTHS_SHORT;
  const mon = months[dt.getUTCMonth()];
  const yr = dt.getUTCFullYear();
  return toLocalizedDigits(`${day} ${mon} ${yr}`, lang);
}

export function addDaysIso(isoDate: string, days: number): string {
  const dt = parseIsoDate(isoDate);
  dt.setUTCDate(dt.getUTCDate() + days);
  return toIsoDate(dt);
}

export function diffDaysIso(fromIso: string, toIso: string): number {
  const from = parseIsoDate(fromIso).getTime();
  const to = parseIsoDate(toIso).getTime();
  return Math.round((to - from) / (1000 * 60 * 60 * 24));
}

export function getEffectiveTodayIso(simulatedDaysOffset = 0, baseTodayIso?: string): string {
  const now = new Date();
  const todayIso =
    baseTodayIso && /^\d{4}-\d{2}-\d{2}$/.test(baseTodayIso)
      ? baseTodayIso
      : toIsoDate(new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())));
  return addDaysIso(todayIso, simulatedDaysOffset);
}

/**
 * Pure deterministic calculation for service delivery deadline.
 * Never delegates date arithmetic to AI.
 */
export function calculateCaseDeadline(
  applicationDateIso: string,
  deadlineDays: number | null,
  effectiveTodayIso: string,
  isCompleted = false
): DeadlineCalculation | null {
  if (!deadlineDays || deadlineDays <= 0) {
    return null;
  }

  const dueDateIso = addDaysIso(applicationDateIso, deadlineDays);
  const rawElapsed = diffDaysIso(applicationDateIso, effectiveTodayIso);
  const daysElapsed = Math.max(0, rawElapsed);
  const daysRemaining = diffDaysIso(effectiveTodayIso, dueDateIso);
  const overdueDays = daysRemaining < 0 ? Math.abs(daysRemaining) : 0;

  let status: DeadlineStatus = 'on_track';
  if (isCompleted) {
    status = 'completed';
  } else if (daysRemaining < 0) {
    status = 'overdue';
  } else if (daysRemaining === 0) {
    status = 'due_today';
  } else if (daysRemaining <= 3) {
    status = 'due_soon';
  }

  const progressPercent = Math.min(100, Math.max(0, Math.round((daysElapsed / deadlineDays) * 100)));

  return {
    applicationDateIso,
    dueDateIso,
    dueDateFormatted: formatShortDate(dueDateIso),
    totalDays: deadlineDays,
    daysElapsed,
    daysRemaining,
    overdueDays,
    progressPercent,
    status,
  };
}

/**
 * Pure deterministic calculation for certificate expiry countdown.
 */
export function calculateCertificateExpiry(
  issueDateIso: string | null | undefined,
  validityDays: number | null,
  explicitExpiryIso: string | null | undefined,
  effectiveTodayIso: string
): ExpiryCalculation | null {
  let expiryIso: string | null = null;
  let resolvedIssueIso = issueDateIso || '';

  if (explicitExpiryIso && /^\d{4}-\d{2}-\d{2}$/.test(explicitExpiryIso)) {
    expiryIso = explicitExpiryIso;
    if (!resolvedIssueIso && validityDays) {
      resolvedIssueIso = addDaysIso(expiryIso, -validityDays);
    }
  } else if (issueDateIso && /^\d{4}-\d{2}-\d{2}$/.test(issueDateIso) && validityDays && validityDays > 0) {
    expiryIso = addDaysIso(issueDateIso, validityDays);
  }

  if (!expiryIso) return null;

  const daysUntilExpiry = diffDaysIso(effectiveTodayIso, expiryIso);
  return {
    issueDateIso: resolvedIssueIso || effectiveTodayIso,
    expiryDateIso: expiryIso,
    expiryDateFormatted: formatFullDate(expiryIso),
    daysUntilExpiry,
    isExpired: daysUntilExpiry < 0,
  };
}

export interface CaseLikeForReminders {
  id: string;
  serviceId: string;
  applicationNumber: string;
  officeName: string;
  applicationDate: string;
  caseKind: 'application' | 'certificate';
  status: 'active' | 'issued' | 'rejected' | 'appealed';
  certificateIssueDate?: string | null;
  certificateExpiryDate?: string | null;
}

export interface ServiceDeadlineLookup {
  [serviceId: string]: {
    deadlineDays: number | null;
    validityDays: number | null;
  };
}

/**
 * Generates reminders at exact statutory milestones:
 * - Application deadlines: 7, 2, 0 days remaining, and first overdue day (-1 day remaining)
 * - Certificate expiries: 30, 7, and 1 day before expiry
 */
export function computeRemindersForCases(
  cases: CaseLikeForReminders[],
  serviceLookup: ServiceDeadlineLookup,
  effectiveTodayIso: string
): GeneratedReminder[] {
  const reminders: GeneratedReminder[] = [];

  for (const item of cases) {
    const svc = serviceLookup[item.serviceId];
    if (!svc) continue;

    if (item.caseKind === 'application' && item.status !== 'issued') {
      const calc = calculateCaseDeadline(item.applicationDate, svc.deadlineDays, effectiveTodayIso, false);
      if (calc) {
        if (calc.daysRemaining === 7) {
          reminders.push({
            id: `${item.id}-dl-7`,
            caseId: item.id,
            applicationNumber: item.applicationNumber,
            serviceId: item.serviceId,
            officeName: item.officeName,
            type: 'deadline_7d',
            category: 'deadline',
            daysValue: 7,
            targetDateFormatted: calc.dueDateFormatted,
            urgency: 'info',
          });
        } else if (calc.daysRemaining === 2) {
          reminders.push({
            id: `${item.id}-dl-2`,
            caseId: item.id,
            applicationNumber: item.applicationNumber,
            serviceId: item.serviceId,
            officeName: item.officeName,
            type: 'deadline_2d',
            category: 'deadline',
            daysValue: 2,
            targetDateFormatted: calc.dueDateFormatted,
            urgency: 'warning',
          });
        } else if (calc.daysRemaining === 0) {
          reminders.push({
            id: `${item.id}-dl-0`,
            caseId: item.id,
            applicationNumber: item.applicationNumber,
            serviceId: item.serviceId,
            officeName: item.officeName,
            type: 'deadline_0d',
            category: 'deadline',
            daysValue: 0,
            targetDateFormatted: calc.dueDateFormatted,
            urgency: 'critical',
          });
        } else if (calc.daysRemaining === -1) {
          reminders.push({
            id: `${item.id}-dl-overdue-1`,
            caseId: item.id,
            applicationNumber: item.applicationNumber,
            serviceId: item.serviceId,
            officeName: item.officeName,
            type: 'deadline_overdue_1d',
            category: 'deadline',
            daysValue: 1,
            targetDateFormatted: calc.dueDateFormatted,
            urgency: 'critical',
          });
        }
      }
    }

    if (item.caseKind === 'certificate' || item.status === 'issued') {
      const expiry = calculateCertificateExpiry(
        item.certificateIssueDate,
        svc.validityDays,
        item.certificateExpiryDate,
        effectiveTodayIso
      );
      if (expiry) {
        if (expiry.daysUntilExpiry === 30) {
          reminders.push({
            id: `${item.id}-exp-30`,
            caseId: item.id,
            applicationNumber: item.applicationNumber,
            serviceId: item.serviceId,
            officeName: item.officeName,
            type: 'expiry_30d',
            category: 'expiry',
            daysValue: 30,
            targetDateFormatted: expiry.expiryDateFormatted,
            urgency: 'info',
          });
        } else if (expiry.daysUntilExpiry === 7) {
          reminders.push({
            id: `${item.id}-exp-7`,
            caseId: item.id,
            applicationNumber: item.applicationNumber,
            serviceId: item.serviceId,
            officeName: item.officeName,
            type: 'expiry_7d',
            category: 'expiry',
            daysValue: 7,
            targetDateFormatted: expiry.expiryDateFormatted,
            urgency: 'warning',
          });
        } else if (expiry.daysUntilExpiry === 1) {
          reminders.push({
            id: `${item.id}-exp-1`,
            caseId: item.id,
            applicationNumber: item.applicationNumber,
            serviceId: item.serviceId,
            officeName: item.officeName,
            type: 'expiry_1d',
            category: 'expiry',
            daysValue: 1,
            targetDateFormatted: expiry.expiryDateFormatted,
            urgency: 'critical',
          });
        }
      }
    }
  }

  return reminders;
}
