import { z } from 'zod';
import { CATALOG_NAME_MAX_LENGTH, isValidCatalogCode, normalizeCatalogCode } from '../../../shared/domain/catalogCode';
import { departmentContent } from '../content/departmentContent';

const { validation } = departmentContent;
const name = z.string().trim().min(1, validation.nameRequired).max(CATALOG_NAME_MAX_LENGTH, validation.nameTooLong);

export const createDepartmentFormSchema = z.object({
  facultyId: z.string().min(1, validation.facultyRequired),
  code: z.string().refine((v) => isValidCatalogCode(normalizeCatalogCode(v)), validation.codeInvalid),
  name,
});
/** Faculty and code are read-only when editing, so only the name is validated. */
export const editDepartmentFormSchema = z.object({ facultyId: z.string(), code: z.string(), name });

export type DepartmentFormValues = z.infer<typeof createDepartmentFormSchema>;
export const DEPARTMENT_FORM_FIELDS = ['facultyId', 'code', 'name'] as const;
