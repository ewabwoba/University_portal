import type { RegistrationCategory } from '@/features/registration';

/** Whether one registered unit may be examined (backend GET /me/exam-eligibility). ASSUMED contract. */
export interface ExamEligibilityEntry {
  readonly unitCode: string;
  readonly unitName: string;
  readonly category: RegistrationCategory;
  readonly eligible: boolean;
  /** Reason codes when not eligible, for example EXAM_FEE_NOT_CLEARED. */
  readonly reasons: readonly string[];
}

export interface ExamCardEntry {
  readonly unitCode: string;
  readonly unitName: string;
  /** Each entry says whether it is a normal, supplementary or retake examination. */
  readonly category: RegistrationCategory;
  /** Calendar date, YYYY-MM-DD, when the timetable has one. */
  readonly examDate: string | null;
  readonly venue: string | null;
}

export const EXAM_CARD_STATUSES = ['VALID', 'REVOKED'] as const;
export type ExamCardStatus = (typeof EXAM_CARD_STATUSES)[number];

/** An issued exam card. Only eligible examination entries appear on it (BR-09). */
export interface ExamCard {
  /** Unique card reference, also the verification code. */
  readonly reference: string;
  readonly status: ExamCardStatus;
  /** ISO timestamp. */
  readonly issuedAt: string;
  readonly semesterLabel: string;
  readonly studentName: string;
  readonly registrationNumber: string;
  readonly programmeName: string;
  readonly entries: readonly ExamCardEntry[];
}

/** What a public verifier sees: enough to confirm the card, nothing more. */
export interface CardVerification {
  readonly status: ExamCardStatus;
  readonly studentName: string;
  readonly registrationNumber: string;
  readonly semesterLabel: string;
  readonly issuedAt: string;
  readonly entries: readonly { readonly unitCode: string; readonly unitName: string; readonly category: RegistrationCategory }[];
}
