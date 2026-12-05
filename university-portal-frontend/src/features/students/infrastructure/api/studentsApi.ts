import type { HttpClient } from '@/shared/application/ports/HttpClient';
import type { Paginated } from '@/shared/domain/types/Paginated';
import type { NewStudent, StudentContact, StudentFilters } from '../../domain/repositories/StudentRepository';

/** Wire format of a student. ASSUMED contract, see docs/API_CONTRACT_ASSUMPTIONS.md. */
export interface StudentDto {
  readonly id: string;
  readonly registrationNumber: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly email: string;
  readonly phone?: string | null;
  readonly programmeId: string;
  readonly programmeName: string;
  readonly campusId: string;
  readonly campusName: string;
  readonly category: string;
  readonly status: string;
  readonly admissionDate: string;
}

export interface StudentsApi {
  list(filters: StudentFilters): Promise<Paginated<StudentDto>>;
  admit(input: NewStudent): Promise<StudentDto>;
  updateContact(id: string, contact: StudentContact): Promise<StudentDto>;
  changeStatus(id: string, status: string, reason: string): Promise<StudentDto>;
}

export function createStudentsApi(http: HttpClient): StudentsApi {
  const path = (id: string, suffix = ''): string => `/students/${encodeURIComponent(id)}${suffix}`;
  return {
    list: (filters) => http.get<Paginated<StudentDto>>('/students', { query: { ...filters } }),
    admit: (input) => http.post<StudentDto>('/students', input, { idempotent: true }),
    updateContact: (id, contact) => http.patch<StudentDto>(path(id), contact),
    changeStatus: (id, status, reason) => http.post<StudentDto>(path(id, '/status'), { status, reason }, { idempotent: true }),
  };
}
