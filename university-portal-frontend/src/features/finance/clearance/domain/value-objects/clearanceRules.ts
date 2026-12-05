import type { ClearanceResult } from '../entities/ClearanceResult';

const FULL = 100;

/** Share of the billed amount that has been paid, as a whole percent from 0 to 100 (100 when nothing was billed). */
export function percentPaid(result: Pick<ClearanceResult, 'billedMinor' | 'paidMinor'>): number {
  if (result.billedMinor <= 0) return FULL;
  return Math.min(Math.floor((result.paidMinor * FULL) / result.billedMinor), FULL);
}
