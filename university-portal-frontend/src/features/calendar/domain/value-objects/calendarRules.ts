import type { AcademicYear, Semester } from '../entities/AcademicYear';

/** Backend bounds. */
export const MAX_SEMESTERS_PER_YEAR = 6;
export const MAX_YEAR_LENGTH_DAYS = 400;
const MS_PER_DAY = 86_400_000;
const YEAR_NAME_PATTERN = /^(\d{4})\/(\d{4})$/;
const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** Midnight UTC of a `YYYY-MM-DD` day (the backend's representation); NaN if malformed. */
export const dayInstant = (day: string): number =>
  DATE_ONLY_PATTERN.test(day) ? Date.parse(`${day}T00:00:00.000Z`) : Number.NaN;

const instant = (iso: string): number => Date.parse(iso);

export function isValidYearName(name: string): boolean {
  const match = YEAR_NAME_PATTERN.exec(name.trim());
  return match !== null && Number(match[2]) === Number(match[1]) + 1;
}

export type YearDateIssue = 'dateInvalid' | 'endBeforeStart' | 'tooLong';

export function validateYearDates(startDate: string, endDate: string): YearDateIssue | null {
  const start = dayInstant(startDate);
  const end = dayInstant(endDate);
  if (Number.isNaN(start) || Number.isNaN(end)) return 'dateInvalid';
  if (end <= start) return 'endBeforeStart';
  return (end - start) / MS_PER_DAY > MAX_YEAR_LENGTH_DAYS ? 'tooLong' : null;
}

/** True when any existing semester would fall outside the (changed) year dates. */
export const semestersOutsideYear = (semesters: readonly Semester[], startDate: string, endDate: string): boolean =>
  semesters.some((s) => dayInstant(s.startDate) < dayInstant(startDate) || dayInstant(s.endDate) > dayInstant(endDate));

/** Everything a semester needs except its identity. */
export interface SemesterDraft {
  readonly sequence: number;
  readonly name: string;
  readonly startDate: string;
  readonly endDate: string;
  readonly registrationOpensAt: string;
  readonly registrationClosesAt: string;
  readonly addDropClosesAt: string | null;
}

export type SemesterIssueCode =
  | 'dateInvalid' | 'endBeforeStart' | 'outsideYear' | 'registrationOrder'
  | 'registrationPastEnd' | 'addDropOutOfRange' | 'overlap' | 'sequenceInvalid' | 'sequenceTaken';

export interface SemesterIssue {
  readonly code: SemesterIssueCode;
  /** The form field the issue belongs to. */
  readonly field: keyof SemesterDraft;
}

/**
 * Mirrors the backend's calendar rules so the UI can reject a bad semester before sending it.
 * Note the backend compares registration and add/drop times against the end date at 00:00 UTC.
 * Semester ranges are exclusive at the boundary: one may end on the day the next begins.
 */
export function validateSemester(
  draft: SemesterDraft,
  year: Pick<AcademicYear, 'startDate' | 'endDate'>,
  siblings: readonly Semester[],
  ignoreId?: string,
): SemesterIssue[] {
  const start = dayInstant(draft.startDate);
  const end = dayInstant(draft.endDate);
  const opens = instant(draft.registrationOpensAt);
  const closes = instant(draft.registrationClosesAt);
  const addDrop = draft.addDropClosesAt ? instant(draft.addDropClosesAt) : null;
  const others = siblings.filter((s) => s.id !== ignoreId);

  if (!Number.isInteger(draft.sequence) || draft.sequence < 1 || draft.sequence > MAX_SEMESTERS_PER_YEAR) {
    return [{ code: 'sequenceInvalid', field: 'sequence' }];
  }
  if (others.some((s) => s.sequence === draft.sequence)) return [{ code: 'sequenceTaken', field: 'sequence' }];
  if (Number.isNaN(start) || Number.isNaN(end)) return [{ code: 'dateInvalid', field: Number.isNaN(start) ? 'startDate' : 'endDate' }];
  if (Number.isNaN(opens) || Number.isNaN(closes) || (addDrop !== null && Number.isNaN(addDrop))) {
    return [{ code: 'dateInvalid', field: Number.isNaN(opens) ? 'registrationOpensAt' : Number.isNaN(closes) ? 'registrationClosesAt' : 'addDropClosesAt' }];
  }

  const issues: SemesterIssue[] = [];
  if (end <= start) issues.push({ code: 'endBeforeStart', field: 'endDate' });
  if (start < dayInstant(year.startDate) || end > dayInstant(year.endDate)) issues.push({ code: 'outsideYear', field: 'startDate' });
  if (closes <= opens) issues.push({ code: 'registrationOrder', field: 'registrationClosesAt' });
  else if (closes > end) issues.push({ code: 'registrationPastEnd', field: 'registrationClosesAt' });
  if (addDrop !== null && (addDrop < opens || addDrop > end)) issues.push({ code: 'addDropOutOfRange', field: 'addDropClosesAt' });
  if (others.some((s) => start < dayInstant(s.endDate) && dayInstant(s.startDate) < end)) issues.push({ code: 'overlap', field: 'startDate' });
  return issues;
}

/** Semester numbers 1 to 6 not yet used in the year. */
export const freeSequences = (semesters: readonly Semester[]): number[] =>
  Array.from({ length: MAX_SEMESTERS_PER_YEAR }, (_, i) => i + 1).filter((n) => !semesters.some((s) => s.sequence === n));

export type SemesterPhase = 'inProgress' | 'registrationOpen' | 'upcoming' | 'ended';

/** Where a semester stands at `now` (UTC days, like the backend). In progress wins over registration open. */
export function semesterPhase(semester: Semester, now: Date): SemesterPhase {
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  if (dayInstant(semester.startDate) <= today && today <= dayInstant(semester.endDate)) return 'inProgress';
  const t = now.getTime();
  if (instant(semester.registrationOpensAt) <= t && t <= instant(semester.registrationClosesAt)) return 'registrationOpen';
  return today < dayInstant(semester.startDate) ? 'upcoming' : 'ended';
}
