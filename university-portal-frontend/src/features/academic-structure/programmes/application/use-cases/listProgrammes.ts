import type { UseCase } from '@/shared/application/types/UseCase';
import type { Paginated } from '@/shared/domain/types/Paginated';
import type { Programme } from '../../domain/entities/Programme';
import type { ProgrammeFilters, ProgrammeRepository } from '../../domain/repositories/ProgrammeRepository';

/** Drops blank search and department filters before calling the backend. */
export function createListProgrammesUseCase(repo: ProgrammeRepository): UseCase<ProgrammeFilters, Paginated<Programme>> {
  return {
    execute: ({ search, departmentId, ...rest }) => {
      const term = search?.trim();
      return repo.list({ ...rest, ...(term ? { search: term } : {}), ...(departmentId ? { departmentId } : {}) });
    },
  };
}
