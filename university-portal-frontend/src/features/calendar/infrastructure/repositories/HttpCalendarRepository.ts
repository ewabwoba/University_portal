import type { Paginated } from '@/shared/domain/types/Paginated';
import type { AcademicYear, CurrentSemester, Semester } from '../../domain/entities/AcademicYear';
import type { CalendarRepository, NewAcademicYear, SemesterChanges, YearChanges } from '../../domain/repositories/CalendarRepository';
import type { SemesterDraft } from '../../domain/value-objects/calendarRules';
import type { CalendarApi } from '../api/calendarApi';
import { toAcademicYear, toCurrentSemester, toSemester } from '../mappers/calendarMapper';

export class HttpCalendarRepository implements CalendarRepository {
  constructor(private readonly api: CalendarApi) {}

  async listYears(query: { page?: number; limit?: number }): Promise<Paginated<AcademicYear>> {
    const page = await this.api.listYears(query);
    return { ...page, items: page.items.map(toAcademicYear) };
  }
  async currentSemester(): Promise<CurrentSemester | null> {
    return toCurrentSemester(await this.api.currentSemester());
  }
  async createYear(input: NewAcademicYear): Promise<AcademicYear> {
    return toAcademicYear(await this.api.createYear(input));
  }
  async updateYear(id: string, changes: YearChanges): Promise<AcademicYear> {
    return toAcademicYear(await this.api.updateYear(id, changes));
  }
  async addSemester(yearId: string, input: SemesterDraft): Promise<Semester> {
    return toSemester(await this.api.addSemester(yearId, input));
  }
  async updateSemester(id: string, changes: SemesterChanges): Promise<Semester> {
    return toSemester(await this.api.updateSemester(id, changes));
  }
}
