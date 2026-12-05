import { describe, expect, it } from 'vitest';
import { loginFormSchema } from '../../../features/identity/presentation/forms/loginFormSchema';

describe('loginFormSchema', () => {
  it('accepts valid credentials and trims the email', () => {
    const result = loginFormSchema.safeParse({ email: '  a@uni.ac.ke ', password: 'x', remember: false });
    expect(result.success && result.data.email).toBe('a@uni.ac.ke');
  });

  it('rejects an empty email, an invalid email and an empty password', () => {
    expect(loginFormSchema.safeParse({ email: '', password: 'x', remember: false }).success).toBe(false);
    expect(loginFormSchema.safeParse({ email: 'nope', password: 'x', remember: false }).success).toBe(false);
    expect(loginFormSchema.safeParse({ email: 'a@b.co', password: '', remember: false }).success).toBe(false);
  });
});
