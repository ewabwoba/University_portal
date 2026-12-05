import type { UseCase } from '@/shared/application/types/UseCase';
import { AppError, type FieldError } from '@/shared/domain/errors/AppError';
import type { ClearanceResult } from '../../domain/entities/ClearanceResult';
import type { ClearanceQuery, ClearanceRepository } from '../../domain/repositories/ClearanceRepository';

/** Looks up a student's recorded clearance for a semester. Both inputs are required (rule code under each field). */
export function createLookupClearanceUseCase(repo: ClearanceRepository): UseCase<ClearanceQuery, ClearanceResult> {
  return {
    async execute({ registrationNumber, semesterId }) {
      const reg = registrationNumber.trim();
      const errors: FieldError[] = [];
      if (reg === '') errors.push({ field: 'registrationNumber', messages: ['required'] });
      if (semesterId === '') errors.push({ field: 'semesterId', messages: ['required'] });
      if (errors.length > 0) throw new AppError({ kind: 'validation', message: 'Invalid lookup.', fieldErrors: errors });
      return repo.lookup({ registrationNumber: reg, semesterId });
    },
  };
}
