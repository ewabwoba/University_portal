import type { MinorUnits } from '@/shared/domain/value-objects/money';

/**
 * The recorded fee-clearance decision for one student and semester (BRD 5.2, FR-11). ASSUMED contract.
 * The decision itself is made by the backend from the active FEE_CLEARANCE policy; the portal only displays it.
 */
export interface ClearanceResult {
  readonly registrationNumber: string;
  readonly studentName: string;
  readonly semesterLabel: string;
  readonly cleared: boolean;
  readonly billedMinor: MinorUnits;
  readonly paidMinor: MinorUnits;
  /** ISO timestamp of the decision, when one has been recorded. */
  readonly decidedAt: string | null;
  /** Plain-language description of the rule applied, supplied by the backend. */
  readonly rule: string | null;
}
