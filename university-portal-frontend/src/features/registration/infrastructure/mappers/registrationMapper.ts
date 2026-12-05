import { AppError } from '@/shared/domain/errors/AppError';
import {
  REGISTRATION_CATEGORIES,
  REGISTRATION_STATUSES,
  type Registration,
  type RegistrationCategory,
  type RegistrationOption,
  type RegistrationStatus,
} from '../../domain/entities/Registration';
import type { RegistrationDto, RegistrationOptionDto } from '../api/registrationsApi';

export const isRegistrationCategory = (value: string): value is RegistrationCategory =>
  (REGISTRATION_CATEGORIES as readonly string[]).includes(value);
const isStatus = (value: string): value is RegistrationStatus => (REGISTRATION_STATUSES as readonly string[]).includes(value);

/** Fails loudly on an unknown category: mislabelling a supplementary as a retake would corrupt the academic record view. */
function readCategory(value: string): RegistrationCategory {
  if (!isRegistrationCategory(value)) throw new AppError({ kind: 'unknown', message: `Unrecognised registration category: ${value}` });
  return value;
}

export function toRegistration(dto: RegistrationDto): Registration {
  if (!isStatus(dto.status)) throw new AppError({ kind: 'unknown', message: `Unrecognised registration status: ${dto.status}` });
  return {
    id: dto.id,
    category: readCategory(dto.category),
    registrationNumber: dto.registrationNumber,
    studentName: dto.studentName,
    unitCode: dto.unitCode,
    unitName: dto.unitName,
    semesterLabel: dto.semesterLabel,
    status: dto.status,
    registeredAt: dto.registeredAt,
    previousAttemptId: dto.previousAttemptId ?? null,
  };
}

export const toRegistrationOption = (dto: RegistrationOptionDto): RegistrationOption => ({
  offeringId: dto.offeringId,
  unitCode: dto.unitCode,
  unitName: dto.unitName,
  semesterLabel: dto.semesterLabel,
  category: readCategory(dto.category),
  previousAttemptId: dto.previousAttemptId ?? null,
  eligible: dto.eligible,
  reasons: dto.reasons ?? [],
});
