import type { HttpClient } from '@/shared/application/ports/HttpClient';
import type { Paginated } from '@/shared/domain/types/Paginated';
import type { RegisterRequest, RegistrationFilters } from '../../domain/repositories/RegistrationRepository';

/** Wire formats. ASSUMED contract, see docs/API_CONTRACT_ASSUMPTIONS.md. */
export interface RegistrationDto {
  readonly id: string;
  readonly category: string;
  readonly registrationNumber: string;
  readonly studentName: string;
  readonly unitCode: string;
  readonly unitName: string;
  readonly semesterLabel: string;
  readonly status: string;
  readonly registeredAt: string;
  readonly previousAttemptId?: string | null;
}

export interface RegistrationOptionDto {
  readonly offeringId: string;
  readonly unitCode: string;
  readonly unitName: string;
  readonly semesterLabel: string;
  readonly category: string;
  readonly previousAttemptId?: string | null;
  readonly eligible: boolean;
  readonly reasons?: readonly string[];
}

export interface RegistrationsApi {
  listMine(): Promise<readonly RegistrationDto[]>;
  listOptions(category: string): Promise<readonly RegistrationOptionDto[]>;
  register(request: RegisterRequest): Promise<RegistrationDto>;
  list(filters: RegistrationFilters): Promise<Paginated<RegistrationDto>>;
}

export function createRegistrationsApi(http: HttpClient): RegistrationsApi {
  return {
    listMine: () => http.get<readonly RegistrationDto[]>('/me/registrations'),
    listOptions: (category) => http.get<readonly RegistrationOptionDto[]>('/me/registration-options', { query: { category } }),
    register: (request) => http.post<RegistrationDto>('/me/registrations', request, { idempotent: true }),
    list: (filters) => http.get<Paginated<RegistrationDto>>('/registrations', { query: { ...filters } }),
  };
}
