import type { Paginated } from '@/shared/domain/types/Paginated';
import type { Department } from '../entities/Department';

export interface DepartmentFilters {
  readonly page?: number;
  readonly limit?: number;
  readonly search?: string;
  readonly isActive?: boolean;
  readonly facultyId?: string;
}

export interface NewDepartment {
  readonly facultyId: string;
  readonly code: string;
  readonly name: string;
}

/** Faculty and code are immutable after creation. */
export interface DepartmentChanges {
  readonly name?: string;
  readonly isActive?: boolean;
}

export interface DepartmentRepository {
  list(filters: DepartmentFilters): Promise<Paginated<Department>>;
  get(id: string): Promise<Department>;
  create(input: NewDepartment): Promise<Department>;
  update(id: string, changes: DepartmentChanges): Promise<Department>;
}
