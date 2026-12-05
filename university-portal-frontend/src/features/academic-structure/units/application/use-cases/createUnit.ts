import type { UseCase } from '@/shared/application/types/UseCase';
import { AppError } from '@/shared/domain/errors/AppError';
import { isValidCatalogCode, normalizeCatalogCode } from '../../../shared/domain/catalogCode';
import type { Unit } from '../../domain/entities/Unit';
import type { NewUnit, UnitRepository } from '../../domain/repositories/UnitRepository';
import { isValidCreditPoints, MAX_CREDIT_POINTS, MIN_CREDIT_POINTS } from '../../domain/value-objects/unitRules';

const invalid = (field: string, message: string): AppError =>
  new AppError({ kind: 'validation', message, fieldErrors: [{ field, messages: [message] }] });

/** Normalises the code and enforces the credit-point range before any request. */
export function createCreateUnitUseCase(repo: UnitRepository): UseCase<NewUnit, Unit> {
  return {
    async execute(input) {
      const code = normalizeCatalogCode(input.code);
      if (!isValidCatalogCode(code)) throw invalid('code', 'Invalid unit code.');
      if (!isValidCreditPoints(input.creditPoints)) {
        throw invalid('creditPoints', `Credit points must be a whole number from ${MIN_CREDIT_POINTS} to ${MAX_CREDIT_POINTS}.`);
      }
      return repo.create({ code, name: input.name.trim(), creditPoints: input.creditPoints });
    },
  };
}
