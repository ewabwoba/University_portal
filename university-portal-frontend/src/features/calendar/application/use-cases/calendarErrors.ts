import { AppError } from '@/shared/domain/errors/AppError';
import type { SemesterIssue, YearDateIssue } from '../../domain/value-objects/calendarRules';

/** Backend error codes the calendar UI reacts to. */
export const CalendarErrorCodes = {
  YEAR_INVALID: 'ACADEMIC_YEAR_INVALID',
  YEAR_OVERLAP: 'ACADEMIC_YEAR_OVERLAP',
  SEMESTER_INVALID: 'SEMESTER_INVALID',
  SEMESTER_OVERLAP: 'SEMESTER_OVERLAP',
  SEMESTER_EXISTS: 'SEMESTER_ALREADY_EXISTS',
} as const;

export const yearDateError = (issue: YearDateIssue, fields: readonly string[]): AppError =>
  new AppError({
    kind: 'validation',
    code: CalendarErrorCodes.YEAR_INVALID,
    message: `Invalid academic year dates (${issue}).`,
    fieldErrors: fields.map((field) => ({ field, messages: [issue] })),
  });

export const semesterIssuesError = (issues: readonly SemesterIssue[]): AppError =>
  new AppError({
    kind: 'validation',
    code: CalendarErrorCodes.SEMESTER_INVALID,
    message: 'Invalid semester.',
    fieldErrors: issues.map((i) => ({ field: i.field, messages: [i.code] })),
  });
