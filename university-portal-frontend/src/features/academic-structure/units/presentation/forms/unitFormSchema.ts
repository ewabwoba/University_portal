import { z } from 'zod';
import { CATALOG_NAME_MAX_LENGTH, isValidCatalogCode, normalizeCatalogCode } from '../../../shared/domain/catalogCode';
import { isValidCreditPoints } from '../../domain/value-objects/unitRules';
import { unitContent } from '../content/unitContent';

const { validation } = unitContent;
const name = z.string().trim().min(1, validation.nameRequired).max(CATALOG_NAME_MAX_LENGTH, validation.nameTooLong);
/** Held as text in the form (an <input>), converted to a number on submit. */
const creditPoints = z.string().trim().refine((v): boolean => v !== '' && isValidCreditPoints(Number(v)), validation.creditsInvalid);

export const createUnitFormSchema = z.object({
  code: z.string().refine((v) => isValidCatalogCode(normalizeCatalogCode(v)), validation.codeInvalid),
  name,
  creditPoints,
});
/** The code is read-only when editing, so it is not re-checked. */
export const editUnitFormSchema = z.object({ code: z.string(), name, creditPoints });

export type UnitFormValues = z.infer<typeof createUnitFormSchema>;
export const UNIT_FORM_FIELDS = ['code', 'name', 'creditPoints'] as const;
