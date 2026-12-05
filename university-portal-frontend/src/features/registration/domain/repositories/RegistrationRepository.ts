import type { Paginated } from '@/shared/domain/types/Paginated';
import type { Registration, RegistrationCategory, RegistrationOption, RegistrationStatus } from '../entities/Registration';

export interface RegistrationFilters {
  readonly page?: number;
  readonly limit?: number;
  /** Matches registration number, student name or unit. */
  readonly search?: string;
  readonly semesterId?: string;
  readonly category?: RegistrationCategory;
  readonly status?: RegistrationStatus;
}

export interface RegisterRequest {
  readonly category: RegistrationCategory;
  readonly offeringId: string;
  readonly previousAttemptId?: string;
}

/** Port for registrations. Implemented in infrastructure/repositories. */
export interface RegistrationRepository {
  /** The signed-in student's own registrations, all categories. */
  listMine(): Promise<readonly Registration[]>;
  listOptions(category: RegistrationCategory): Promise<readonly RegistrationOption[]>;
  register(request: RegisterRequest): Promise<Registration>;
  /** Staff view across students. */
  list(filters: RegistrationFilters): Promise<Paginated<Registration>>;
}
