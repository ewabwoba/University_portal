import type { UseCase } from '@/shared/application/types/UseCase';
import { AppError } from '@/shared/domain/errors/AppError';
import type { Programme } from '../../domain/entities/Programme';
import type { ProgrammeChanges, ProgrammeRepository } from '../../domain/repositories/ProgrammeRepository';
import { isValidDuration } from '../../domain/value-objects/programmeRules';

export interface UpdateProgrammeInput {
  readonly id: string;
  readonly changes: ProgrammeChanges;
}

/** Sends only provided changes; rejects an out-of-range duration locally. */
export function createUpdateProgrammeUseCase(repo: ProgrammeRepository): UseCase<UpdateProgrammeInput, Programme> {
  return {
    async execute({ id, changes }) {
      if (changes.durationYears !== undefined && !isValidDuration(changes.durationYears)) {
        throw new AppError({ kind: 'validation', message: 'Invalid duration.', fieldErrors: [{ field: 'durationYears', messages: ['Invalid duration.'] }] });
      }
      const name = changes.name?.trim();
      return repo.update(id, {
        ...(name ? { name } : {}),
        ...(changes.durationYears !== undefined ? { durationYears: changes.durationYears } : {}),
        ...(changes.isActive !== undefined ? { isActive: changes.isActive } : {}),
      });
    },
  };
}
