import type { Paginated } from '@/shared/domain/types/Paginated';
import type { Faculty } from '../entities/Faculty';

export interface FacultyFilters {
  readonly page?: number;
  readonly limit?: number;
  readonly search?: string;
  readonly isActive?: boolean;
  readonly campusId?: string;
}

export interface NewFaculty {
  readonly campusId: string;
  readonly code: string;
  readonly name: string;
}

/** Campus and code are immutable after creation. */
export interface FacultyChanges {
  readonly name?: string;
  readonly isActive?: boolean;
}

export interface FacultyRepository {
  list(filters: FacultyFilters): Promise<Paginated<Faculty>>;
  get(id: string): Promise<Faculty>;
  create(input: NewFaculty): Promise<Faculty>;
  update(id: string, changes: FacultyChanges): Promise<Faculty>;
}
