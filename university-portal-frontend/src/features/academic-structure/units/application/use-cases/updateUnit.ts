import type { UseCase } from '@/shared/application/types/UseCase';
import { AppError } from '@/shared/domain/errors/AppError';
import type { Unit } from '../../domain/entities/Unit';
import type { UnitChanges, UnitRepository } from '../../domain/repositories/UnitRepository';
import { isValidCreditPoints } from '../../domain/value-objects/unitRules';

export interface UpdateUnitInput {
  readonly id: string;
  readonly changes: UnitChanges;
}

/** Sends only provided changes; rejects out-of-range credit points locally. */
export function createUpdateUnitUseCase(repo: UnitRepository): UseCase<UpdateUnitInput, Unit> {
  return {
    async execute({ id, changes }) {
      if (changes.creditPoints !== undefined && !isValidCreditPoints(changes.creditPoints)) {
        throw new AppError({ kind: 'validation', message: 'Invalid credit points.', fieldErrors: [{ field: 'creditPoints', messages: ['Invalid credit points.'] }] });
      }
      const name = changes.name?.trim();
      return repo.update(id, {
        ...(name ? { name } : {}),
        ...(changes.creditPoints !== undefined ? { creditPoints: changes.creditPoints } : {}),
        ...(changes.isActive !== undefined ? { isActive: changes.isActive } : {}),
      });
    },
  };
}
