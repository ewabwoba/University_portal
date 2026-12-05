import { z } from 'zod';
import type { AcademicYear } from '../../domain/entities/AcademicYear';
import { isValidYearName, semestersOutsideYear, validateYearDates } from '../../domain/value-objects/calendarRules';
import { calendarContent } from '../content/calendarContent';

const { validation } = calendarContent;

/** Create validates the name too; edit only the dates, and that existing semesters still fit. */
export function buildYearFormSchema(mode: 'create' | 'edit', year: AcademicYear | null) {
  return z
    .object({
      name: z.string(),
      startDate: z.string().min(1, validation.dateRequired),
      endDate: z.string().min(1, validation.dateRequired),
    })
    .superRefine((v, ctx) => {
      if (mode === 'create' && !isValidYearName(v.name)) ctx.addIssue({ code: 'custom', path: ['name'], message: validation.yearName });
      const issue = validateYearDates(v.startDate, v.endDate);
      if (issue) ctx.addIssue({ code: 'custom', path: [issue === 'dateInvalid' ? 'startDate' : 'endDate'], message: validation.year[issue] });
      else if (year && semestersOutsideYear(year.semesters, v.startDate, v.endDate)) {
        ctx.addIssue({ code: 'custom', path: ['startDate'], message: validation.semestersOutside });
      }
    });
}

export type YearFormValues = z.infer<ReturnType<typeof buildYearFormSchema>>;
export const YEAR_FORM_FIELDS = ['name', 'startDate', 'endDate'] as const;
