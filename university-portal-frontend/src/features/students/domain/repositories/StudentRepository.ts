import type { Paginated } from '@/shared/domain/types/Paginated';
import type { AdmissionCategory, Student, StudentStatus } from '../entities/Student';

export interface StudentFilters {
  readonly page?: number;
  readonly limit?: number;
  /** Matches name, email or registration number. */
  readonly search?: string;
  readonly programmeId?: string;
  readonly status?: StudentStatus;
  readonly category?: AdmissionCategory;
}

export interface NewStudent {
  readonly firstName: string;
  readonly lastName: string;
  readonly email: string;
  readonly phone?: string;
  readonly programmeId: string;
  readonly campusId: string;
  readonly category: AdmissionCategory;
  readonly admissionDate: string;
  /** National ID or passport number. Write-only: never read back. */
  readonly identityNumber?: string;
}

export interface StudentContact {
  readonly email: string;
  readonly phone: string | null;
}

/** Port for student records. Implemented in infrastructure/repositories. */
export interface StudentRepository {
  list(filters: StudentFilters): Promise<Paginated<Student>>;
  admit(input: NewStudent): Promise<Student>;
  updateContact(id: string, contact: StudentContact): Promise<Student>;
  changeStatus(id: string, status: StudentStatus, reason: string): Promise<Student>;
}
