import { HaqCase } from '../types';
import { addDaysIso, getEffectiveTodayIso } from '../utils/deadlineMath';

export function buildDemoCases(baseTodayIso?: string): HaqCase[] {
  const today = baseTodayIso || getEffectiveTodayIso(0);

  return [
    {
      id: 'demo-income-due-soon',
      userId: 'demo',
      serviceId: 'income_certificate',
      applicationNumber: 'MH-PN-2026-40918',
      applicantName: 'Rahul V. Deshmukh',
      officeName: 'Tehsil Office Haveli, Pune',
      applicationDate: addDaysIso(today, -13), // 2 days remaining on 15d SLA
      caseKind: 'application',
      status: 'active',
      notes: 'Applied at Aaple Sarkar Kendra for college scholarship.',
      isDemo: true,
    },
    {
      id: 'demo-domicile-due-today',
      userId: 'demo',
      serviceId: 'domicile_certificate',
      applicationNumber: 'MH-THN-2026-19204',
      applicantName: 'Sneha S. Kulkarni',
      officeName: 'Tehsil Office Kalyan, Thane',
      applicationDate: addDaysIso(today, -15), // 0 days remaining (Due Today!) -> +1d hits first overdue day
      caseKind: 'application',
      status: 'active',
      notes: 'All 15-year residence electricity bills attached.',
      isDemo: true,
    },
    {
      id: 'demo-caste-overdue',
      userId: 'demo',
      serviceId: 'caste_certificate',
      applicationNumber: 'MH-NGP-2026-07351',
      applicantName: 'Pravin M. Kamble',
      officeName: 'SDO Office Nagpur Rural',
      applicationDate: addDaysIso(today, -51), // 6 days overdue on 45d SLA
      caseKind: 'application',
      status: 'active',
      notes: 'Pending verification past 45-day notified deadline.',
      isDemo: true,
    },
    {
      id: 'demo-income-watch-7d',
      userId: 'demo',
      serviceId: 'income_certificate',
      applicationNumber: 'MH-NSK-2026-55102',
      applicantName: 'Anita R. Pawar',
      officeName: 'Tehsil Office Nashik',
      applicationDate: addDaysIso(today, -7), // +1 day hits 7d reminder
      caseKind: 'application',
      status: 'active',
      notes: 'Submitted with Talathi income report.',
      isDemo: true,
    },
    {
      id: 'demo-cert-expiring-7d',
      userId: 'demo',
      serviceId: 'income_certificate',
      applicationNumber: 'MH-PN-2025-88219',
      applicantName: 'Rahul V. Deshmukh',
      officeName: 'Tehsil Office Haveli, Pune',
      applicationDate: addDaysIso(today, -373),
      caseKind: 'certificate',
      status: 'issued',
      certificateIssueDate: addDaysIso(today, -358), // expires in 7 days (365d validity)
      certificateExpiryDate: addDaysIso(today, 7),
      notes: 'Annual income certificate expiring soon — prepare renewal documents.',
      isDemo: true,
    },
    {
      id: 'demo-cert-expiring-31d',
      userId: 'demo',
      serviceId: 'income_certificate',
      applicationNumber: 'MH-AUR-2025-31490',
      applicantName: 'Meera K. Jadhav',
      officeName: 'Tehsil Office Chhatrapati Sambhajinagar',
      applicationDate: addDaysIso(today, -349),
      caseKind: 'certificate',
      status: 'issued',
      certificateIssueDate: addDaysIso(today, -334), // +1 day hits 30d expiry reminder
      certificateExpiryDate: addDaysIso(today, 31),
      notes: 'Needed for next semester fee concession.',
      isDemo: true,
    },
  ];
}

export interface SimulatedOfficeStat {
  office: string;
  district: string;
  onTimePercent: number;
  medianDays: number;
  totalProcessed: number;
}

export interface SimulatedRejectionReason {
  reasonKey: 'incomplete_income' | 'blurry_scan' | 'missing_vanshavali' | 'address_mismatch' | 'unsigned_self_declaration';
  countPercent: number;
}

export const SIMULATED_OFFICE_DELIVERY: SimulatedOfficeStat[] = [
  { office: 'Tehsil Office Haveli', district: 'Pune', onTimePercent: 86, medianDays: 12, totalProcessed: 1420 },
  { office: 'Tehsil Office Nashik', district: 'Nashik', onTimePercent: 81, medianDays: 13, totalProcessed: 980 },
  { office: 'Tehsil Office Kalyan', district: 'Thane', onTimePercent: 74, medianDays: 15, totalProcessed: 1640 },
  { office: 'SDO Office Nagpur Rural', district: 'Nagpur', onTimePercent: 68, medianDays: 39, totalProcessed: 710 },
  { office: 'Tehsil Office Karveer', district: 'Kolhapur', onTimePercent: 89, medianDays: 11, totalProcessed: 890 },
];

export const SIMULATED_REJECTION_REASONS: SimulatedRejectionReason[] = [
  { reasonKey: 'blurry_scan', countPercent: 34 },
  { reasonKey: 'unsigned_self_declaration', countPercent: 25 },
  { reasonKey: 'incomplete_income', countPercent: 19 },
  { reasonKey: 'address_mismatch', countPercent: 13 },
  { reasonKey: 'missing_vanshavali', countPercent: 9 },
];
