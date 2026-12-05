import { describe, expect, it } from 'vitest';
import { loginContent } from '../../../features/identity/presentation/content/loginContent';
import { describeLoginError } from '../../../features/identity/presentation/forms/describeLoginError';
import { AppError } from '../../../shared/domain/errors/AppError';

describe('describeLoginError', () => {
  it('shows a generic credentials message for 401 without leaking backend text', () => {
    const view = describeLoginError(new AppError({ kind: 'unauthorized', message: 'User not found' }));
    expect(view.message).toBe(loginContent.errors.invalidCredentials);
  });
  it('includes the correlation id for server errors', () => {
    const view = describeLoginError(new AppError({ kind: 'server', message: 'boom', correlationId: 'c-9' }));
    expect(view.reference).toBe('c-9');
  });
  it('handles non-AppError values', () => {
    expect(describeLoginError(new Error('x')).message).toBe(loginContent.errors.generic);
  });
});
