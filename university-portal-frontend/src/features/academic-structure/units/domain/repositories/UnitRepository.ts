import type { Paginated } from '@/shared/domain/types/Paginated';
import type { Unit } from '../entities/Unit';

export interface UnitFilters {
  readonly page?: number;
  readonly limit?: number;
  readonly search?: string;
  readonly isActive?: boolean;
}

export interface NewUnit {
  readonly code: string;
  readonly name: string;
  readonly creditPoints: number;
}

/** Code is immutable after creation. */
export interface UnitChanges {
  readonly name?: string;
  readonly creditPoints?: number;
  readonly isActive?: boolean;
}

export interface UnitRepository {
  list(filters: UnitFilters): Promise<Paginated<Unit>>;
  get(id: string): Promise<Unit>;
  create(input: NewUnit): Promise<Unit>;
  update(id: string, changes: UnitChanges): Promise<Unit>;
}
