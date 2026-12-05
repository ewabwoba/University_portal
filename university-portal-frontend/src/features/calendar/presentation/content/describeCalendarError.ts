import { isAppError } from '@/shared/domain/errors/AppError';
import { describeAppError, type ErrorView } from '@/shared/presentation/content/describeAppError';
import { calendarContent } from './calendarContent';

const MESSAGES: Readonly<Record<string, string>> = calendarContent.errors;

/** Calendar-specific message for known backend codes, otherwise the generic description. */
export function describeCalendarError(error: unknown): ErrorView {
  if (isAppError(error) && error.code) {
    const message = MESSAGES[error.code];
    if (message) return { message };
  }
  return describeAppError(error);
}
