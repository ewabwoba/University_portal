import type { UseCase } from '@/shared/application/types/UseCase';
import type { Campus } from '../../domain/entities/Campus';
import type { CampusChanges, CampusRepository } from '../../domain/repositories/CampusRepository';

export interface UpdateCampusInput {
  readonly id: string;
  readonly changes: CampusChanges;
}

/**
 * Trims text changes and drops empty ones.
 * TECH DEBT: the backend update accepts `location?: string`, so an existing location cannot be cleared from the UI.
 */
export function createUpdateCampusUseCase(repo: CampusRepository): UseCase<UpdateCampusInput, Campus> {
  return {
    execute({ id, changes }) {
      const name = changes.name?.trim();
      const location = changes.location?.trim();
      return repo.update(id, {
        ...(name ? { name } : {}),
        ...(location ? { location } : {}),
        ...(changes.isActive !== undefined ? { isActive: changes.isActive } : {}),
      });
    },
  };
}
