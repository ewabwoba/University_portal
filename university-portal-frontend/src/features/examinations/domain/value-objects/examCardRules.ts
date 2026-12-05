import type { ExamCard, ExamCardEntry, ExamEligibilityEntry } from '../entities/ExamCard';

const REFERENCE_PATTERN = /^[A-Za-z0-9-]{6,64}$/;

export const eligibleEntries = (entries: readonly ExamEligibilityEntry[]): readonly ExamEligibilityEntry[] =>
  entries.filter((entry) => entry.eligible);

/** A card is only generated when at least one entry is eligible (BR-09); ineligible units never appear on it. */
export const canGenerateCard = (entries: readonly ExamEligibilityEntry[]): boolean => entries.some((entry) => entry.eligible);

/** A revoked card (for example after a hold) can be neither presented nor downloaded. */
export const isCardUsable = (card: Pick<ExamCard, 'status'>): boolean => card.status === 'VALID';

/** Shape check for a verification code, so a malformed URL never becomes a request. */
export const isPlausibleReference = (reference: string): boolean => REFERENCE_PATTERN.test(reference);

export const pdfFilename = (card: Pick<ExamCard, 'reference'>): string => `exam-card-${card.reference}.pdf`;

/** Entries in sitting order: dated entries by date, undated last, then by unit code. */
export function sortEntries(entries: readonly ExamCardEntry[]): readonly ExamCardEntry[] {
  return [...entries].sort((a, b) => {
    if (a.examDate !== b.examDate) {
      if (a.examDate === null) return 1;
      if (b.examDate === null) return -1;
      return a.examDate < b.examDate ? -1 : 1;
    }
    return a.unitCode.localeCompare(b.unitCode);
  });
}
