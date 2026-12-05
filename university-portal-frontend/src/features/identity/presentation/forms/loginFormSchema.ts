import { z } from 'zod';
import { loginContent } from '../content/loginContent';

const { validation } = loginContent;

export const loginFormSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, validation.emailRequired)
    .pipe(z.email(validation.emailInvalid)),
  password: z.string().min(1, validation.passwordRequired),
  remember: z.boolean(),
});

export type LoginFormValues = z.infer<typeof loginFormSchema>;
