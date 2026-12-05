import { z } from 'zod';
import { isValidEmail } from '@/shared/domain/value-objects/email';
import { userAdminContent } from '../content/userAdminContent';

const { issue, rolesRequired } = userAdminContent.validation;

export const userFormSchema = z.object({
  email: z.string().trim().min(1, issue['required']).refine(isValidEmail, issue['invalid']),
  fullName: z.string().trim().min(1, issue['required']),
  roles: z.array(z.string()).min(1, rolesRequired),
});

export type UserFormValues = z.infer<typeof userFormSchema>;
