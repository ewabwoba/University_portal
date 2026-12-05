import { AppError, type AppErrorKind } from '@/shared/domain/errors/AppError';

/** Backend error codes the offerings UI reacts to. */
export const OfferingErrorCodes = {
  EXISTS: 'OFFERING_ALREADY_EXISTS',
  HAS_ENROLMENTS: 'OFFERING_HAS_ENROLMENTS',
  CANCELLED: 'OFFERING_CANCELLED',
  CAPACITY_BELOW_ENROLMENT: 'CAPACITY_BELOW_ENROLMENT',
  UNIT_NOT_FOUND: 'UNIT_NOT_FOUND',
  SEMESTER_NOT_FOUND: 'SEMESTER_NOT_FOUND',
  PARENT_INACTIVE: 'PARENT_INACTIVE',
} as const;

export function offeringError(kind: AppErrorKind, code: string, field?: string): AppError {
  return new AppError({
    kind,
    code,
    message: `Offering rule violated (${code}).`,
    ...(field ? { fieldErrors: [{ field, messages: [code] }] } : {}),
  });
}
