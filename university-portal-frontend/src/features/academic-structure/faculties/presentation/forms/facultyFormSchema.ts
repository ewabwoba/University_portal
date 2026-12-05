import { z } from 'zod';
import { CATALOG_NAME_MAX_LENGTH, isValidCatalogCode, normalizeCatalogCode } from '../../../shared/domain/catalogCode';
import { facultyContent } from '../content/facultyContent';

const { validation } = facultyContent;
const name = z.string().trim().min(1, validation.nameRequired).max(CATALOG_NAME_MAX_LENGTH, validation.nameTooLong);

export const createFacultyFormSchema = z.object({
  campusId: z.string().min(1, validation.campusRequired),
  code: z.string().refine((v) => isValidCatalogCode(normalizeCatalogCode(v)), validation.codeInvalid),
  name,
});
/** Campus and code are read-only when editing, so only the name is validated. */
export const editFacultyFormSchema = z.object({ campusId: z.string(), code: z.string(), name });

export type FacultyFormValues = z.infer<typeof createFacultyFormSchema>;
export const FACULTY_FORM_FIELDS = ['campusId', 'code', 'name'] as const;
