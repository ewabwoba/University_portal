import type { UseCase } from '@/shared/application/types/UseCase';
import { AppError } from '@/shared/domain/errors/AppError';
import type { Paginated } from '@/shared/domain/types/Paginated';
import type { FeeStructure } from '../../domain/entities/FeeStructure';
import type { FeeStructureFilters, FeeStructureRepository } from '../../domain/repositories/FeeStructureRepository';
import { validateFeeStructure, type RawFeeStructure } from '../../domain/value-objects/feeStructureRules';

export interface CreateFeeStructureInput extends RawFeeStructure {
  /** Empty means the structure applies to every campus. */
  readonly campusId: string;
}

export function createListFeeStructuresUseCase(repo: FeeStructureRepository): UseCase<FeeStructureFilters, Paginated<FeeStructure>> {
  return {
    execute: ({ page, limit, semesterId, category }) =>
      repo.list({
        ...(page !== undefined ? { page } : {}),
        ...(limit !== undefined ? { limit } : {}),
        ...(semesterId ? { semesterId } : {}),
        ...(category ? { category } : {}),
      }),
  };
}

/** Validates the structure (rule codes per field) and submits it with parsed minor-unit amounts. */
export function createCreateFeeStructureUseCase(repo: FeeStructureRepository): UseCase<CreateFeeStructureInput, FeeStructure> {
  return {
    async execute(input) {
      const { items, issues } = validateFeeStructure(input);
      const entries = Object.entries(issues);
      if (entries.length > 0) {
        throw new AppError({
          kind: 'validation',
          message: 'Invalid fee structure.',
          fieldErrors: entries.map(([field, code]) => ({ field, messages: [code] })),
        });
      }
      return repo.create({
        programmeId: input.programmeId,
        semesterId: input.semesterId,
        category: input.category,
        items,
        ...(input.campusId ? { campusId: input.campusId } : {}),
      });
    },
  };
}
