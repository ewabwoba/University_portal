import { z } from 'zod';
import { validateAdmission, validateContact } from '../../domain/value-objects/studentRules';
import { studentContent } from '../content/studentContent';

const messages = studentContent.validation.issue;

/** Rules live in the domain; these schemas only translate issue codes to messages on the right field. */
export const admissionFormSchema = z
  .object({
    firstName: z.string(),
    lastName: z.string(),
    email: z.string(),
    phone: z.string(),
    identityNumber: z.string(),
    programmeId: z.string(),
    campusId: z.string(),
    category: z.string(),
    admissionDate: z.string(),
  })
  .superRefine((values, ctx) => {
    for (const [field, code] of Object.entries(validateAdmission(values))) {
      ctx.addIssue({ code: 'custom', path: [field], message: messages[code] });
    }
  });

export const contactFormSchema = z
  .object({ email: z.string(), phone: z.string() })
  .superRefine((values, ctx) => {
    for (const [field, code] of Object.entries(validateContact(values))) {
      ctx.addIssue({ code: 'custom', path: [field], message: messages[code] });
    }
  });

export type AdmissionFormValues = z.infer<typeof admissionFormSchema>;
export type ContactFormValues = z.infer<typeof contactFormSchema>;
