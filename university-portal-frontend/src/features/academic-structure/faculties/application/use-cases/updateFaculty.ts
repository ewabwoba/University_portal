import type { UseCase } from '@/shared/application/types/UseCase';
import type { Faculty } from '../../domain/entities/Faculty';
import type { FacultyChanges, FacultyRepository } from '../../domain/repositories/FacultyRepository';

export interface UpdateFacultyInput {
  readonly id: string;
  readonly changes: FacultyChanges;
}

/** Sends only the provided changes; a blank name is ignored rather than sent. */
export function createUpdateFacultyUseCase(repo: FacultyRepository): UseCase<UpdateFacultyInput, Faculty> {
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
