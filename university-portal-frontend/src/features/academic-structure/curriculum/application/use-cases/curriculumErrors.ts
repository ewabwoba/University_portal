import { AppError, type FieldError } from '@/shared/domain/errors/AppError';
import { isEditableVersion } from '../../domain/value-objects/curriculumRules';
import type { EditContext } from '../dto/EditContext';

export const CurriculumErrorCodes = {
  ENTRY_EXISTS: 'ENTRY_EXISTS',
  PREREQUISITE_INVALID: 'PREREQUISITE_INVALID',
  PREREQUISITE_CYCLE: 'PREREQUISITE_CYCLE',
  CURRICULUM_VERSION_INVALID: 'CURRICULUM_VERSION_INVALID',
  PARENT_INACTIVE: 'PARENT_INACTIVE',
} as const;

export const invalidField = (field: string, message: string): AppError =>
  new AppError({ kind: 'validation', message, fieldErrors: [{ field, messages: [message] } satisfies FieldError] });

/** Throws the same error the backend would, so the UI never sends a write to a locked version. */
export function assertEditable(context: EditContext): void {
  if (!isEditableVersion(context.curriculumVersion, context.currentVersion)) {
    throw new AppError({ kind: 'validation', code: CurriculumErrorCodes.CURRICULUM_VERSION_INVALID, message: 'This curriculum version is read-only.' });
  }
}
