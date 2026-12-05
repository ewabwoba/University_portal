import type { UseCase } from '@/shared/application/types/UseCase';
import type { Paginated } from '@/shared/domain/types/Paginated';
import type { Unit } from '../../domain/entities/Unit';
import type { UnitFilters, UnitRepository } from '../../domain/repositories/UnitRepository';

/** Drops a blank search term so the backend never receives an empty filter. */
export function createListUnitsUseCase(repo: UnitRepository): UseCase<UnitFilters, Paginated<Unit>> {
  return {
    execute: ({ search, ...rest }) => {
      const term = search?.trim();
      return repo.list(term ? { ...rest, search: term } : rest);
    },
  };
}
