import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { isAppError } from '@/shared/domain/errors/AppError';

/**
 * Copies backend per-field validation messages onto the matching form fields.
 * Returns the number of fields marked, so callers can fall back to a banner when it is 0.
 */
export function applyFieldErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fields: readonly Path<T>[],
  /** Optional rewrite of each message (e.g. rule codes to plain language). Defaults to the backend text. */
  translate: (message: string) => string = (message) => message,
): number {
  if (!isAppError(error)) return 0;
  let marked = 0;
  for (const entry of error.fieldErrors) {
    const field = fields.find((name) => name === entry.field);
    const message = entry.messages[0];
    if (field && message) {
      setError(field, { message: translate(message) });
      marked += 1;
    }
  }
  return marked;
}
