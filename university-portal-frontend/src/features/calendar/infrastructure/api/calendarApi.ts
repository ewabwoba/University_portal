import type { HttpClient } from '@/shared/application/ports/HttpClient';
import type { Paginated } from '@/shared/domain/types/Paginated';
import type { NewAcademicYear, SemesterChanges, YearChanges } from '../../domain/repositories/CalendarRepository';
import type { SemesterDraft } from '../../domain/value-objects/calendarRules';

/** Wire formats (backend yearView / semester / SemesterInfo). Date-only fields arrive as midnight-UTC timestamps. */
export interface SemesterDto {
  readonly id: string;
  readonly academicYearId: string;
  readonly sequence: number;
  readonly name: string;
  readonly startDate: string;
  readonly endDate: string;
  readonly registrationOpensAt: string;
  readonly registrationClosesAt: string;
  readonly addDropClosesAt: string | null;
}

export interface AcademicYearDto {
  readonly id: string;
  readonly name: string;
  readonly startDate: string;
  readonly endDate: string;
  readonly semesters: readonly SemesterDto[];
}

export interface CurrentSemesterDto extends SemesterDto {
  readonly academicYearName: string;
}

export interface CalendarApi {
  listYears(query: { page?: number; limit?: number }): Promise<Paginated<AcademicYearDto>>;
  /** The backend returns an empty body when no semester is in progress. */
  currentSemester(): Promise<CurrentSemesterDto | null | undefined>;
  createYear(input: NewAcademicYear): Promise<AcademicYearDto>;
  updateYear(id: string, changes: YearChanges): Promise<AcademicYearDto>;
  addSemester(yearId: string, input: SemesterDraft): Promise<SemesterDto>;
  updateSemester(id: string, changes: SemesterChanges): Promise<SemesterDto>;
}

const enc = encodeURIComponent;

export function createCalendarApi(http: HttpClient): CalendarApi {
  return {
    listYears: (query) => http.get<Paginated<AcademicYearDto>>('/academic-years', { query: { ...query } }),
    currentSemester: () => http.get<CurrentSemesterDto | null | undefined>('/academic-years/current-semester'),
    createYear: (input) => http.post<AcademicYearDto>('/academic-years', input, { idempotent: true }),
    updateYear: (id, changes) => http.patch<AcademicYearDto>(`/academic-years/${enc(id)}`, changes),
    addSemester: (yearId, input) => http.post<SemesterDto>(`/academic-years/${enc(yearId)}/semesters`, input, { idempotent: true }),
    updateSemester: (id, changes) => http.patch<SemesterDto>(`/semesters/${enc(id)}`, changes),
  };
}
