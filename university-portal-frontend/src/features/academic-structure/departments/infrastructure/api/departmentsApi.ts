import type { HttpClient } from '@/shared/application/ports/HttpClient';
import type { Paginated } from '@/shared/domain/types/Paginated';
import type { DepartmentChanges, DepartmentFilters, NewDepartment } from '../../domain/repositories/DepartmentRepository';

/** Wire format of a department (backend departmentView). */
export interface DepartmentDto {
  readonly id: string;
  readonly facultyId: string;
  readonly code: string;
  readonly name: string;
  readonly isActive: boolean;
}

export interface DepartmentsApi {
  list(filters: DepartmentFilters): Promise<Paginated<DepartmentDto>>;
  get(id: string): Promise<DepartmentDto>;
  create(input: NewDepartment): Promise<DepartmentDto>;
  update(id: string, changes: DepartmentChanges): Promise<DepartmentDto>;
}

export function createDepartmentsApi(http: HttpClient): DepartmentsApi {
  return {
    list: (filters) => http.get<Paginated<DepartmentDto>>('/departments', { query: { ...filters } }),
    get: (id) => http.get<DepartmentDto>(`/departments/${encodeURIComponent(id)}`),
    create: (input) => http.post<DepartmentDto>('/departments', input, { idempotent: true }),
    update: (id, changes) => http.patch<DepartmentDto>(`/departments/${encodeURIComponent(id)}`, changes),
  };
}
