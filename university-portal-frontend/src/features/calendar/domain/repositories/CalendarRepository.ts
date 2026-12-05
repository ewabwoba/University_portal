import type { Paginated } from '@/shared/domain/types/Paginated';
import type { AcademicYear, CurrentSemester, Semester } from '../entities/AcademicYear';
import type { SemesterDraft } from '../value-objects/calendarRules';

export interface NewAcademicYear {
  readonly name: string;
  readonly startDate: string;
  readonly endDate: string;
}

/** The name is immutable; only the dates can change. */
export interface YearChanges {
  readonly startDate?: string;
  readonly endDate?: string;
}

/**
 * The sequence is immutable.
 * TECH DEBT: the backend cannot clear an add/drop deadline once set (the field only accepts a value).
 */
export type SemesterChanges = Partial<Omit<SemesterDraft, 'sequence' | 'addDropClosesAt'>> & { readonly addDropClosesAt?: string };

export interface CalendarRepository {
  listYears(query: { page?: number; limit?: number }): Promise<Paginated<AcademicYear>>;
  currentSemester(): Promise<CurrentSemester | null>;
  createYear(input: NewAcademicYear): Promise<AcademicYear>;
  updateYear(id: string, changes: YearChanges): Promise<AcademicYear>;
  addSemester(yearId: string, input: SemesterDraft): Promise<Semester>;
  updateSemester(id: string, changes: SemesterChanges): Promise<Semester>;
}
