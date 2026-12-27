export interface BillingPlan {
  code: 'pass_3h' | 'pass_12h' | 'pass_7d' | 'pass_30d';
  label: string;
  durationLabel: string;
  durationSeconds: number;
  amountUsd: number;
  amountLabel: string;
  note: string;
}

export const BILLING_PLANS: BillingPlan[] = [
  {
    code: 'pass_3h',
    label: '3-Hour Pass',
    durationLabel: '3 hours',
    durationSeconds: 3 * 3600,
    amountUsd: 1.0,
    amountLabel: '$1.00',
    note: 'One focused revision session',
  },
  {
    code: 'pass_12h',
    label: '12-Hour Pass',
    durationLabel: '12 hours',
    durationSeconds: 12 * 3600,
    amountUsd: 2.5,
    amountLabel: '$2.50',
    note: 'Full day of practice & notes',
  },
  {
    code: 'pass_7d',
    label: '7-Day Pass',
    durationLabel: '7 days',
    durationSeconds: 7 * 24 * 3600,
    amountUsd: 10.0,
    amountLabel: '$10.00',
    note: 'Best for exam-week prep',
  },
  {
    code: 'pass_30d',
    label: '1-Month Pass',
    durationLabel: '30 days',
    durationSeconds: 30 * 24 * 3600,
    amountUsd: 30.0,
    amountLabel: '$30.00',
    note: 'Full month across all 10 syllabuses',
  },
];

export function getBillingPlan(code: string): BillingPlan | null {
  return BILLING_PLANS.find((plan) => plan.code === code) ?? null;
}