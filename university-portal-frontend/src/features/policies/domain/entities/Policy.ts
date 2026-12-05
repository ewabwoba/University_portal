export const POLICY_STATUSES = ['DRAFT', 'ACTIVE', 'SUPERSEDED', 'REJECTED'] as const;
export type PolicyStatus = (typeof POLICY_STATUSES)[number];

/** Typed parameter values of a policy. Money is held in minor units; see policyTypes. */
export type PolicyParameters = Readonly<Record<string, string | number | boolean>>;

/** One version of an institutional rule set (backend GET /policies). Only an approved version is enforced. */
export interface Policy {
  readonly id: string;
  /** Kept as text so a type the UI does not know yet is shown rather than crashing the list. */
  readonly type: string;
  readonly version: number;
  readonly status: PolicyStatus;
  /** Calendar date, YYYY-MM-DD. */
  readonly effectiveFrom: string;
  readonly parameters: PolicyParameters;
  readonly note: string | null;
  readonly createdById: string;
  readonly createdAt: string;
  readonly decidedById: string | null;
  readonly decidedAt: string | null;
  readonly decisionComment: string | null;
}
