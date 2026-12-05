/**
 * Declarative description of every policy type the portal can draft (BRD section 13).
 * Adding a type or a field here is all the form, validation and display layers need.
 * ASSUMED parameter keys: see docs/API_CONTRACT_ASSUMPTIONS.md. Values here are structure and
 * validation limits only; the institution's actual thresholds always come from the policies API.
 * GRADING is deferred: it needs a repeating grade-band editor (Phase 5).
 */
export const POLICY_TYPE_KEYS = [
  'FEE_CLEARANCE',
  'SUPPLEMENTARY_ELIGIBILITY',
  'RETAKE',
  'EXAM_CARD',
  'RESULT_GOVERNANCE',
] as const;
export type PolicyTypeKey = (typeof POLICY_TYPE_KEYS)[number];

export const isPolicyTypeKey = (value: string): value is PolicyTypeKey =>
  (POLICY_TYPE_KEYS as readonly string[]).includes(value);

export type PolicyFieldKind = 'enum' | 'percentage' | 'integer' | 'money' | 'boolean';

export interface PolicyFieldDef {
  readonly key: string;
  readonly kind: PolicyFieldKind;
  /** enum only: the allowed values. */
  readonly options?: readonly string[];
  /** integer only: inclusive bounds. */
  readonly min?: number;
  readonly max?: number;
  /** Shown (and validated) only while another field holds this raw value. */
  readonly visibleWhen?: { readonly field: string; readonly equals: string };
}

export interface PolicyDefinition {
  readonly type: PolicyTypeKey;
  readonly fields: readonly PolicyFieldDef[];
}

const flag = (key: string, visibleWhen?: PolicyFieldDef['visibleWhen']): PolicyFieldDef =>
  visibleWhen ? { key, kind: 'boolean', visibleWhen } : { key, kind: 'boolean' };

export const POLICY_DEFINITIONS: Readonly<Record<PolicyTypeKey, PolicyDefinition>> = {
  FEE_CLEARANCE: {
    type: 'FEE_CLEARANCE',
    fields: [
      { key: 'mode', kind: 'enum', options: ['FULL', 'PERCENTAGE', 'FIXED_AMOUNT'] },
      { key: 'minimumPercentage', kind: 'percentage', visibleWhen: { field: 'mode', equals: 'PERCENTAGE' } },
      { key: 'minimumAmount', kind: 'money', visibleWhen: { field: 'mode', equals: 'FIXED_AMOUNT' } },
      flag('separateExamThreshold'),
      { key: 'examMinimumPercentage', kind: 'percentage', visibleWhen: { field: 'separateExamThreshold', equals: 'true' } },
    ],
  },
  SUPPLEMENTARY_ELIGIBILITY: {
    type: 'SUPPLEMENTARY_ELIGIBILITY',
    fields: [
      { key: 'maxAttempts', kind: 'integer', min: 1, max: 5 },
      { key: 'maxQualifyingMark', kind: 'integer', min: 0, max: 100 },
      flag('carryForwardCoursework'),
      flag('feeRequired'),
    ],
  },
  RETAKE: {
    type: 'RETAKE',
    fields: [
      { key: 'maxAttempts', kind: 'integer', min: 1, max: 10 },
      flag('requiresFullAttendance'),
      flag('requiresCoursework'),
      flag('feeRequired'),
      { key: 'previousGradeTreatment', kind: 'enum', options: ['KEEP_BOTH', 'REPLACE_WITH_LATEST', 'BEST_OF'] },
    ],
  },
  EXAM_CARD: {
    type: 'EXAM_CARD',
    fields: [
      { key: 'revalidation', kind: 'enum', options: ['AT_GENERATION', 'BEFORE_EACH_EXAM'] },
      flag('allowHoldRevocation'),
    ],
  },
  RESULT_GOVERNANCE: {
    type: 'RESULT_GOVERNANCE',
    fields: [
      flag('requireHodModeration'),
      flag('requireExamBoardReview'),
      flag('delegatedApproverEnabled'),
      flag('publicationSeparateFromApproval'),
      flag('notifyOnPublication'),
      flag('notifyOnCorrection'),
    ],
  },
};
