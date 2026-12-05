import type { HttpClient } from '@/shared/application/ports/HttpClient';
import type { Paginated } from '@/shared/domain/types/Paginated';
import type { NewUnit, UnitChanges, UnitFilters } from '../../domain/repositories/UnitRepository';

/** Wire format of a unit (backend unitView). */
export interface UnitDto {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly creditPoints: number;
  readonly isActive: boolean;
}

export interface UnitsApi {
  list(filters: UnitFilters): Promise<Paginated<UnitDto>>;
  get(id: string): Promise<UnitDto>;
  create(input: NewUnit): Promise<UnitDto>;
  update(id: string, changes: UnitChanges): Promise<UnitDto>;
}

export function createUnitsApi(http: HttpClient): UnitsApi {
  return {
    list: (filters) => http.get<Paginated<UnitDto>>('/units', { query: { ...filters } }),
    get: (id) => http.get<UnitDto>(`/units/${encodeURIComponent(id)}`),
    create: (input) => http.post<UnitDto>('/units', input, { idempotent: true }),
    update: (id, changes) => http.patch<UnitDto>(`/units/${encodeURIComponent(id)}`, changes),
  };
}
