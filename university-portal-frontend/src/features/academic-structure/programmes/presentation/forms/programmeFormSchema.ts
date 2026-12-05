import { z } from 'zod';
import { CATALOG_NAME_MAX_LENGTH, isValidCatalogCode, normalizeCatalogCode } from '../../../shared/domain/catalogCode';
import { isAwardType, isValidDuration } from '../../domain/value-objects/programmeRules';
import { programmeContent } from '../content/programmeContent';

const { validation } = programmeContent;
const name = z.string().trim().min(1, validation.nameRequired).max(CATALOG_NAME_MAX_LENGTH, validation.nameTooLong);
/** Held as text in the form (an <input>), converted to a number on submit. */
const durationYears = z.string().trim().refine((v) => v !== '' && isValidDuration(Number(v)), validation.durationInvalid);

export const createProgrammeFormSchema = z.object({
  departmentId: z.string().min(1, validation.departmentRequired),
  code: z.string().refine((v) => isValidCatalogCode(normalizeCatalogCode(v)), validation.codeInvalid),
  name,
  awardType: z.string().refine((v): boolean => isAwardType(v), validation.awardRequired),
  durationYears,
});
/** Department, code and award type are read-only when editing. */
export const editProgrammeFormSchema = z.object({ departmentId: z.string(), code: z.string(), awardType: z.string(), name, durationYears });

export type ProgrammeFormValues = z.infer<typeof createProgrammeFormSchema>;
export const PROGRAMME_FORM_FIELDS = ['departmentId', 'code', 'name', 'awardType', 'durationYears'] as const;
