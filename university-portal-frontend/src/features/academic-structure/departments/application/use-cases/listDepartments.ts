import type { UseCase } from '@/shared/application/types/UseCase';
import type { Paginated } from '@/shared/domain/types/Paginated';
import type { Department } from '../../domain/entities/Department';
import type { DepartmentFilters, DepartmentRepository } from '../../domain/repositories/DepartmentRepository';

/** Drops blank search terms and blank faculty filters before calling the backend. */
export function createListDepartmentsUseCase(repo: DepartmentRepository): UseCase<DepartmentFilters, Paginated<Department>> {
  return {
    execute: ({ search, facultyId, ...rest }) => {
      const term = search?.trim();
      return repo.list({
        ...rest,
        ...(term ? { search: term } : {}),
        ...(facultyId ? { facultyId } : {}),
      });
    },
  };
}
