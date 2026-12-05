import type { UseCase } from '@/shared/application/types/UseCase';
import type { Paginated } from '@/shared/domain/types/Paginated';
import type { Faculty } from '../../domain/entities/Faculty';
import type { FacultyFilters, FacultyRepository } from '../../domain/repositories/FacultyRepository';

/** Drops blank search terms and blank campus filters before calling the backend. */
export function createListFacultiesUseCase(repo: FacultyRepository): UseCase<FacultyFilters, Paginated<Faculty>> {
  return {
    execute: ({ search, campusId, ...rest }) => {
      const term = search?.trim();
      return repo.list({
        ...rest,
        ...(term ? { search: term } : {}),
        ...(campusId ? { campusId } : {}),
      });
    },
  };
}
