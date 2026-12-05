import type { UseCase } from '@/shared/application/types/UseCase';
import { AppError } from '@/shared/domain/errors/AppError';
import type { Offering } from '../../domain/entities/Offering';
import type { NewOffering, OfferingRepository } from '../../domain/repositories/OfferingRepository';
import { isValidCapacity, isValidClassGroup, MAX_OFFERING_CAPACITY, normalizeClassGroup } from '../../domain/value-objects/offeringRules';

const invalid = (field: string, message: string): AppError =>
  new AppError({ kind: 'validation', message, fieldErrors: [{ field, messages: [message] }] });

/** Validates the unit, semester, class group and capacity; a blank class group is omitted so the backend defaults it to "A". */
export function createCreateOfferingUseCase(repo: OfferingRepository): UseCase<NewOffering, Offering> {
  return {
    async execute({ unitId, semesterId, classGroup, capacity }) {
      if (!unitId) throw invalid('unitId', 'Select a unit.');
      if (!semesterId) throw invalid('semesterId', 'Select a semester.');
      const group = classGroup ? normalizeClassGroup(classGroup) : '';
      if (group && !isValidClassGroup(group)) throw invalid('classGroup', 'Class group must be 1 to 10 letters or digits.');
      if (!isValidCapacity(capacity)) throw invalid('capacity', `Capacity must be a whole number from 1 to ${MAX_OFFERING_CAPACITY}.`);
      return repo.create({ unitId, semesterId, capacity, ...(group ? { classGroup: group } : {}) });
    },
  };
}
