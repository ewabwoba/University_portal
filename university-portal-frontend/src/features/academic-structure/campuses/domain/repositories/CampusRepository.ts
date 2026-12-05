import type { Paginated } from '@/shared/domain/types/Paginated';
import type { Campus } from '../entities/Campus';

export interface CampusFilters {
  readonly page?: number;
  readonly limit?: number;
  readonly search?: string;
  readonly isActive?: boolean;
}

export interface NewCampus {
  readonly code: string;
  readonly name: string;
  readonly location?: string;
}

/** Code is immutable after creation, so it is not part of the changes. */
export interface CampusChanges {
  readonly name?: string;
  readonly location?: string;
  readonly isActive?: boolean;
}

/** Port for campus persistence. Implemented in infrastructure/repositories. */
export interface CampusRepository {
  list(filters: CampusFilters): Promise<Paginated<Campus>>;
  create(input: NewCampus): Promise<Campus>;
  update(id: string, changes: CampusChanges): Promise<Campus>;
}
