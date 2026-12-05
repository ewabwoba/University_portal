import { isAppError } from '@/shared/domain/errors/AppError';
import { describeAppError, type ErrorView } from '@/shared/presentation/content/describeAppError';
import { curriculumContent } from './curriculumContent';

const MESSAGES: Readonly<Record<string, string>> = curriculumContent.errors;

/** Curriculum-specific message for known backend codes, otherwise the generic description. */
export function describeCurriculumError(error: unknown): ErrorView {
  if (isAppError(error) && error.code) {
    const message = MESSAGES[error.code];
    if (message) return { message };
  }
  return describeAppError(error);
}
