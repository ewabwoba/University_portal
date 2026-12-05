import { z } from 'zod';
import { isValidSemester, isValidStudyYear } from '../../domain/value-objects/curriculumRules';
import { curriculumContent } from '../content/curriculumContent';

const { validation } = curriculumContent;

/** The year limit depends on the programme length, so the schema is built per programme. Selects hold text. */
export function buildEntryFormSchema(mode: 'create' | 'edit', programmeDurationYears: number) {
  return z
    .object({
      unitId: z.string(),
      studyYear: z.string().refine((v): boolean => isValidStudyYear(Number(v), programmeDurationYears), validation.yearInvalid(programmeDurationYears)),
      recommendedSemester: z.string().refine((v): boolean => isValidSemester(Number(v)), validation.semesterInvalid),
      isCompulsory: z.boolean(),
    })
    .refine((v) => mode === 'edit' || v.unitId !== '', { path: ['unitId'], message: validation.unitRequired });
}

export type EntryFormValues = z.infer<ReturnType<typeof buildEntryFormSchema>>;
export const ENTRY_FORM_FIELDS = ['unitId', 'studyYear', 'recommendedSemester', 'isCompulsory'] as const;
