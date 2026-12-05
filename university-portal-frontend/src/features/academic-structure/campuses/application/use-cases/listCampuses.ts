import type { UseCase } from '@/shared/application/types/UseCase';
import type { Paginated } from '@/shared/domain/types/Paginated';
import type { Campus } from '../../domain/entities/Campus';
import type { CampusFilters, CampusRepository } from '../../domain/repositories/CampusRepository';

/** Lists campuses; a blank search is dropped so the backend never receives an empty filter. */
export function createListCampusesUseCase(repo: CampusRepository): UseCase<CampusFilters, Paginated<Campus>> {
  return {
    execute: ({ search, ...rest }) => {
      const term = search?.trim();
      return repo.list(term ? { ...rest, search: term } : rest);
    },
  };
}
