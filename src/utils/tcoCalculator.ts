/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Pure TCO calculation helpers comparing LegalBates ($0) vs. Adobe Acrobat Pro / Standard.
 */

export type AcrobatPlanTier = 'pro' | 'standard';

export interface AcrobatPlanSpec {
  id: AcrobatPlanTier;
  label: string;
  annualPerSeatUsd: number;
  threeYearRoundedUsd: number;
  notes: string;
}

export const ACROBAT_PLAN_SPECS: Record<AcrobatPlanTier, AcrobatPlanSpec> = {
  pro: {
    id: 'pro',
    label: 'Adobe Acrobat Pro (Individual / Teams)',
    annualPerSeatUsd: 239.88,
    threeYearRoundedUsd: 720,
    notes: 'Required for built-in Bates numbering and permanent redaction tools ($19.99/mo billed annually).',
  },
  standard: {
    id: 'standard',
    label: 'Adobe Acrobat Standard (No Redact / No Bates)',
    annualPerSeatUsd: 155.88,
    threeYearRoundedUsd: 468,
    notes: 'Lacks built-in permanent redaction and Bates numbering ($12.99/mo billed annually).',
  },
};

export interface TcoCalculationResult {
  seats: number;
  plan: AcrobatPlanSpec;
  legalBatesThreeYearUsd: number;
  competitorYear1Usd: number;
  competitorThreeYearExactUsd: number;
  competitorThreeYearRoundedUsd: number;
  threeYearSavingsUsd: number;
}

export function clampSeatCount(rawSeats: number): number {
  if (!Number.isFinite(rawSeats)) return 1;
  return Math.max(1, Math.min(250, Math.round(rawSeats)));
}

export function calculateThreeYearTco(
  rawSeats: number,
  planTier: AcrobatPlanTier = 'pro'
): TcoCalculationResult {
  const seats = clampSeatCount(rawSeats);
  const plan = ACROBAT_PLAN_SPECS[planTier];
  const competitorYear1Usd = Number((seats * plan.annualPerSeatUsd).toFixed(2));
  const competitorThreeYearExactUsd = Number((competitorYear1Usd * 3).toFixed(2));
  const competitorThreeYearRoundedUsd = seats * plan.threeYearRoundedUsd;

  return {
    seats,
    plan,
    legalBatesThreeYearUsd: 0,
    competitorYear1Usd,
    competitorThreeYearExactUsd,
    competitorThreeYearRoundedUsd,
    threeYearSavingsUsd: competitorThreeYearExactUsd,
  };
}

export function formatUsd(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}
