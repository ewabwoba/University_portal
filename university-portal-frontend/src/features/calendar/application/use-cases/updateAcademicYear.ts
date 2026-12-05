import type { UseCase } from '@/shared/application/types/UseCase';
import { AppError } from '@/shared/domain/errors/AppError';
import type { AcademicYear } from '../../domain/entities/AcademicYear';
import type { CalendarRepository, YearChanges } from '../../domain/repositories/CalendarRepository';
import { semestersOutsideYear, validateYearDates } from '../../domain/value-objects/calendarRules';
import { CalendarErrorCodes, yearDateError } from './calendarErrors';

export interface UpdateYearInput {
  /** The year as currently loaded, used to validate the merged result. */
  readonly year: AcademicYear;
  readonly changes: YearChanges;
}

/** Validates the resulting dates and that existing semesters still fit inside the year. */
export function createUpdateAcademicYearUseCase(repo: CalendarRepository): UseCase<UpdateYearInput, AcademicYear> {
  return {
    async execute({ year, changes }) {
      const startDate = changes.startDate ?? year.startDate;
      const endDate = changes.endDate ?? year.endDate;
      const issue = validateYearDates(startDate, endDate);
      if (issue) throw yearDateError(issue, ['startDate', 'endDate']);
      if (semestersOutsideYear(year.semesters, startDate, endDate)) {
        throw new AppError({
          kind: 'validation', code: CalendarErrorCodes.YEAR_INVALID, message: 'Semesters would fall outside the year.',
          fieldErrors: [{ field: 'startDate', messages: ['semestersOutside'] }, { field: 'endDate', messages: ['semestersOutside'] }],
        });
      }
      return repo.updateYear(year.id, { startDate, endDate });
    },
  };
}
