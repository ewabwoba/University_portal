import type { UseCase } from '@/shared/application/types/UseCase';
import type { Department } from '../../domain/entities/Department';
import type { DepartmentChanges, DepartmentRepository } from '../../domain/repositories/DepartmentRepository';

export interface UpdateDepartmentInput {
  readonly id: string;
  readonly changes: DepartmentChanges;
}

/** Sends only the provided changes; a blank name is ignored rather than sent. */
export function createUpdateDepartmentUseCase(repo: DepartmentRepository): UseCase<UpdateDepartmentInput, Department> {
  return {
    execute({ id, changes }) {
      const name = changes.name?.trim();
      return repo.update(id, {
        ...(name ? { name } : {}),
        ...(changes.isActive !== undefined ? { isActive: changes.isActive } : {}),
      });
    },
  };
}
