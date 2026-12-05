import { isAppError, type AppError } from '@/shared/domain/errors/AppError';
import { commonContent } from './commonContent';

export interface ErrorView {
  readonly message: string;
  readonly reference?: string | undefined;
}

const MESSAGE_BY_KIND: Partial<Record<AppError['kind'], string>> = {
  forbidden: commonContent.errors.forbidden,
  not_found: commonContent.errors.notFound,
  conflict: commonContent.errors.conflict,
  rate_limited: commonContent.errors.rateLimited,
  network: commonContent.errors.network,
  validation: commonContent.errors.validation,
};

/** Turns any thrown value into a safe, user-facing message (never raw backend text). */
export function describeAppError(error: unknown): ErrorView {
  if (!isAppError(error)) return { message: commonContent.errors.generic };
  return {
    message: MESSAGE_BY_KIND[error.kind] ?? commonContent.errors.generic,
    reference: error.kind === 'server' || error.kind === 'unknown' ? error.correlationId : undefined,
  };
}
