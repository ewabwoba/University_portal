import type { HttpClient } from '@/shared/application/ports/HttpClient';
import type { Paginated } from '@/shared/domain/types/Paginated';
import type { CampusChanges, CampusFilters, NewCampus } from '../../domain/repositories/CampusRepository';

/** Wire format of a campus (backend campusView). */
export interface CampusDto {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly location: string | null;
  readonly isActive: boolean;
}

export interface CampusesApi {
  list(filters: CampusFilters): Promise<Paginated<CampusDto>>;
  create(input: NewCampus): Promise<CampusDto>;
  update(id: string, changes: CampusChanges): Promise<CampusDto>;
}

export function createCampusesApi(http: HttpClient): CampusesApi {
  return {
    list: (filters) => http.get<Paginated<CampusDto>>('/campuses', { query: { ...filters } }),
    create: (input) => http.post<CampusDto>('/campuses', input, { idempotent: true }),
    update: (id, changes) => http.patch<CampusDto>(`/campuses/${encodeURIComponent(id)}`, changes),
  };
}
