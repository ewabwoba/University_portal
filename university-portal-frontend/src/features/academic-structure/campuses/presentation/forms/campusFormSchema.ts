import { z } from 'zod';
import { CAMPUS_NAME_MAX_LENGTH, isValidCampusCode, normalizeCampusCode } from '../../domain/value-objects/campusCode';
import { campusContent } from '../content/campusContent';

const { validation } = campusContent;

const fields = {
  name: z.string().trim().min(1, validation.nameRequired).max(CAMPUS_NAME_MAX_LENGTH, validation.nameTooLong),
  location: z.string().trim().max(CAMPUS_NAME_MAX_LENGTH, validation.locationTooLong),
};

/** Create mode validates the code; in edit mode the code is read-only so it is not re-checked. */
export const createCampusFormSchema = z.object({
  code: z.string().refine((value) => isValidCampusCode(normalizeCampusCode(value)), validation.codeInvalid),
  ...fields,
});
export const editCampusFormSchema = z.object({ code: z.string(), ...fields });

export type CampusFormValues = z.infer<typeof createCampusFormSchema>;
export const CAMPUS_FORM_FIELDS = ['code', 'name', 'location'] as const;
