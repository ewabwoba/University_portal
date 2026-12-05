import type { HttpClient } from '@/shared/application/ports/HttpClient';
import type { Paginated } from '@/shared/domain/types/Paginated';
import type { ProgrammeChanges, ProgrammeFilters, NewProgramme } from '../../domain/repositories/ProgrammeRepository';
import type { AwardType } from '../../domain/value-objects/programmeRules';

/** Wire format of a programme (backend programmeView). */
export interface ProgrammeDto {
  readonly id: string;
  readonly departmentId: string;
  readonly code: string;
  readonly name: string;
  readonly awardType: AwardType;
  readonly durationYears: number;
  readonly currentCurriculumVersion: number;
  readonly isActive: boolean;
}

export interface ProgrammesApi {
  list(filters: ProgrammeFilters): Promise<Paginated<ProgrammeDto>>;
  get(id: string): Promise<ProgrammeDto>;
  create(input: NewProgramme): Promise<ProgrammeDto>;
  update(id: string, changes: ProgrammeChanges): Promise<ProgrammeDto>;
}

export function createProgrammesApi(http: HttpClient): ProgrammesApi {
  return {
    list: (filters) => http.get<Paginated<ProgrammeDto>>('/programmes', { query: { ...filters } }),
    get: (id) => http.get<ProgrammeDto>(`/programmes/${encodeURIComponent(id)}`),
    create: (input) => http.post<ProgrammeDto>('/programmes', input, { idempotent: true }),
    update: (id, changes) => http.patch<ProgrammeDto>(`/programmes/${encodeURIComponent(id)}`, changes),
  };
}
