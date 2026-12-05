import { isAppError } from '@/shared/domain/errors/AppError';
import { describeAppError, type ErrorView } from '@/shared/presentation/content/describeAppError';
import { translateOfferingMessage } from './offeringContent';

/** Offering-specific message for known backend codes, otherwise the generic description. */
export function describeOfferingError(error: unknown): ErrorView {
  if (isAppError(error) && error.code) {
    const message = translateOfferingMessage(error.code);
    if (message !== error.code) return { message };
  }
  return describeAppError(error);
}
