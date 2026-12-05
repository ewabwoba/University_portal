import { z } from 'zod';
import type { AcademicYear, Semester } from '../../domain/entities/AcademicYear';
import { type SemesterDraft, validateSemester } from '../../domain/value-objects/calendarRules';
import { calendarContent } from '../content/calendarContent';
import { toIsoFromLocalInput } from './localDateTime';

const { validation } = calendarContent;
const NAME_MAX = 150;

export interface SemesterFormValues {
  sequence: string;
  name: string;
  startDate: string;
  endDate: string;
  registrationOpensAt: string;
  registrationClosesAt: string;
  addDropClosesAt: string;
}

/** Converts the form's text values to the domain draft (local date-times become UTC ISO strings). */
export function draftFromValues(v: SemesterFormValues): SemesterDraft {
  return {
    sequence: Number(v.sequence),
    name: v.name,
    startDate: v.startDate,
    endDate: v.endDate,
    registrationOpensAt: toIsoFromLocalInput(v.registrationOpensAt),
    registrationClosesAt: toIsoFromLocalInput(v.registrationClosesAt),
    addDropClosesAt: v.addDropClosesAt === '' ? null : toIsoFromLocalInput(v.addDropClosesAt),
  };
}

/** Runs the same calendar rules as the use case, so the form shows problems before anything is sent. */
export function buildSemesterFormSchema(year: AcademicYear, editing: Semester | null) {
  return z
    .object({
      sequence: z.string(),
      name: z.string().trim().min(1, validation.nameRequired).max(NAME_MAX),
      startDate: z.string().min(1, validation.dateRequired),
      endDate: z.string().min(1, validation.dateRequired),
      registrationOpensAt: z.string().min(1, validation.dateTimeRequired),
      registrationClosesAt: z.string().min(1, validation.dateTimeRequired),
      addDropClosesAt: z.string(),
    })
    .superRefine((v, ctx) => {
      if (editing?.addDropClosesAt && v.addDropClosesAt === '') {
        ctx.addIssue({ code: 'custom', path: ['addDropClosesAt'], message: validation.addDropRequired });
      }
      for (const issue of validateSemester(draftFromValues(v), year, year.semesters, editing?.id)) {
        ctx.addIssue({ code: 'custom', path: [issue.field], message: validation.semester[issue.code] });
      }
    });
}

export const SEMESTER_FORM_FIELDS = ['sequence', 'name', 'startDate', 'endDate', 'registrationOpensAt', 'registrationClosesAt', 'addDropClosesAt'] as const;
