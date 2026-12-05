import { isAppError } from '../../../../shared/domain/errors/AppError';
import { loginContent } from '../content/loginContent';

export interface LoginErrorView {
  readonly message: string;
  readonly reference?: string | undefined;
}

/** Maps any thrown value to a user-facing message. Never exposes backend detail text. */
export function describeLoginError(error: unknown): LoginErrorView {
  const { errors } = loginContent;
  if (!isAppError(error)) return { message: errors.generic };
  switch (error.kind) {
    case 'unauthorized':
    case 'validation':
      return { message: errors.invalidCredentials };
    case 'rate_limited':
      return { message: errors.rateLimited };
    case 'network':
      return { message: errors.network };
    default:
      return { message: errors.generic, reference: error.correlationId };
  }
}
