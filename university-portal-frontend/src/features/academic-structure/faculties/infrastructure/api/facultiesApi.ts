import type { HttpClient } from '@/shared/application/ports/HttpClient';
import type { Paginated } from '@/shared/domain/types/Paginated';
import type { FacultyChanges, FacultyFilters, NewFaculty } from '../../domain/repositories/FacultyRepository';

/** Wire format of a faculty (backend facultyView). */
export interface FacultyDto {
  readonly id: string;
  readonly campusId: string;
  readonly code: string;
  readonly name: string;
  readonly isActive: boolean;
}

export interface FacultiesApi {
  list(filters: FacultyFilters): Promise<Paginated<FacultyDto>>;
  get(id: string): Promise<FacultyDto>;
  create(input: NewFaculty): Promise<FacultyDto>;
  update(id: string, changes: FacultyChanges): Promise<FacultyDto>;
}

export function createFacultiesApi(http: HttpClient): FacultiesApi {
  return {
    list: (filters) => http.get<Paginated<FacultyDto>>('/faculties', { query: { ...filters } }),
    get: (id) => http.get<FacultyDto>(`/faculties/${encodeURIComponent(id)}`),
    create: (input) => http.post<FacultyDto>('/faculties', input, { idempotent: true }),
    update: (id, changes) => http.patch<FacultyDto>(`/faculties/${encodeURIComponent(id)}`, changes),
  };
}
