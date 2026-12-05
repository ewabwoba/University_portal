import type { PolicyStatus } from '../../domain/entities/Policy';
import type { PolicyIssueCode } from '../../domain/value-objects/policyRules';
import type { PolicyTypeKey } from '../../domain/value-objects/policyTypes';

export interface PolicyFieldText {
  readonly label: string;
  readonly hint?: string;
}

export const policyContent = {
  title: 'Policies',
  description: 'Institutional rules for fee clearance, supplementary exams, retakes, exam cards and result governance. A policy only takes effect once a second person approves it.',
  draft: 'Draft policy',
  filters: { type: 'Policy type', status: 'Status', all: 'All' },
  columns: { policy: 'Policy', version: 'Version', status: 'Status', effectiveFrom: 'Effective from', drafted: 'Drafted', actions: 'Actions' },
  version: (n: number): string => `v${n}`,
  view: 'View',
  review: 'Review',
  empty: 'No policies yet. Draft the first one so registration and examination rules can be enforced.',
  unknownType: (type: string): string => `Unrecognised policy (${type})`,
  statuses: { DRAFT: 'Awaiting approval', ACTIVE: 'Active', SUPERSEDED: 'Superseded', REJECTED: 'Rejected' } satisfies Record<PolicyStatus, string>,
  types: {
    FEE_CLEARANCE: { label: 'Fee clearance', description: 'How much of the fees a student must have paid before registering.' },
    SUPPLEMENTARY_ELIGIBILITY: { label: 'Supplementary eligibility', description: 'Who may sit a supplementary examination.' },
    RETAKE: { label: 'Retake rules', description: 'What a student must do to retake a failed unit.' },
    EXAM_CARD: { label: 'Exam cards', description: 'When exam card eligibility is checked and how holds work.' },
    RESULT_GOVERNANCE: { label: 'Result governance', description: 'Review, approval and publication steps for results.' },
  } satisfies Record<PolicyTypeKey, { label: string; description: string }>,
  fields: {
    FEE_CLEARANCE: {
      mode: { label: 'Clearance rule' },
      minimumPercentage: { label: 'Minimum fees paid (%)', hint: 'A whole number from 1 to 100.' },
      minimumAmount: { label: 'Minimum amount paid', hint: 'In the institution currency, for example 25000 or 25000.50.' },
      separateExamThreshold: { label: 'Use a different threshold for exam eligibility' },
      examMinimumPercentage: { label: 'Minimum fees paid for exams (%)', hint: 'A whole number from 1 to 100.' },
    },
    SUPPLEMENTARY_ELIGIBILITY: {
      maxAttempts: { label: 'Maximum supplementary attempts', hint: 'Between 1 and 5.' },
      maxQualifyingMark: { label: 'Highest mark that still qualifies', hint: 'A whole number from 0 to 100.' },
      carryForwardCoursework: { label: 'Carry coursework marks forward' },
      feeRequired: { label: 'A fee is charged' },
    },
    RETAKE: {
      maxAttempts: { label: 'Maximum retake attempts', hint: 'Between 1 and 10.' },
      requiresFullAttendance: { label: 'Requires full attendance' },
      requiresCoursework: { label: 'Requires coursework again' },
      feeRequired: { label: 'A fee is charged' },
      previousGradeTreatment: { label: 'Treatment of the earlier grade' },
    },
    EXAM_CARD: {
      revalidation: { label: 'When eligibility is checked' },
      allowHoldRevocation: { label: 'Cards can be revoked while a hold applies' },
    },
    RESULT_GOVERNANCE: {
      requireHodModeration: { label: 'Head of department moderation required' },
      requireExamBoardReview: { label: 'Examination board review required' },
      delegatedApproverEnabled: { label: 'Delegated amendment approvers allowed' },
      publicationSeparateFromApproval: { label: 'Publishing is a separate step from approval' },
      notifyOnPublication: { label: 'Notify students on publication' },
      notifyOnCorrection: { label: 'Notify students when a result is corrected' },
    },
  } satisfies Record<PolicyTypeKey, Readonly<Record<string, PolicyFieldText>>>,
  options: {
    FULL: 'Full payment',
    PERCENTAGE: 'Minimum percentage',
    FIXED_AMOUNT: 'Fixed amount',
    KEEP_BOTH: 'Keep both attempts',
    REPLACE_WITH_LATEST: 'Replace with the latest',
    BEST_OF: 'Use the best attempt',
    AT_GENERATION: 'Once, when the card is generated',
    BEFORE_EACH_EXAM: 'Before each examination',
  } as Readonly<Record<string, string>>,
  boolean: { yes: 'Yes', no: 'No' },
  selectPlaceholder: 'Select…',
  form: {
    createTitle: 'Draft policy',
    typeLabel: 'Policy type',
    effectiveFromLabel: 'Effective from',
    effectiveFromHint: 'The first day this version applies.',
    noteLabel: 'Note for the approver',
    parametersHeading: 'Rules',
    create: 'Submit for approval',
    creating: 'Submitting…',
  },
  reviewModal: {
    title: (type: string, version: number): string => `${type}, version ${version}`,
    parameters: 'Rules',
    note: 'Note from the drafter',
    drafted: 'Drafted',
    decided: 'Decision',
    decisionComment: 'Decision comment',
    effectiveFrom: 'Effective from',
    commentLabel: 'Comment',
    commentHint: 'Required to reject. Optional when approving.',
    approve: 'Approve',
    reject: 'Reject',
    working: 'Working…',
    ownDraft: 'You drafted this policy, so another approver must decide it.',
    close: 'Close',
  },
  validation: {
    typeRequired: 'Choose a policy type.',
    effectiveFromInvalid: 'Enter a valid date.',
    noteTooLong: 'The note must be 500 characters or fewer.',
    issue: {
      required: 'This field is required.',
      invalid: 'Enter a valid value.',
      out_of_range: 'This value is outside the allowed range.',
    } satisfies Record<PolicyIssueCode, string>,
    selfApproval: 'You cannot approve a policy you drafted.',
    notPending: 'This policy is no longer awaiting approval. Refresh the list.',
    commentRequired: 'Enter a reason for rejecting this policy.',
  },
} as const;
