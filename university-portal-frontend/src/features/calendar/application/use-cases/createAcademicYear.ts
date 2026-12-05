import type { UseCase } from '@/shared/application/types/UseCase';
import { AppError } from '@/shared/domain/errors/AppError';
import type { AcademicYear } from '../../domain/entities/AcademicYear';
import type { CalendarRepository, NewAcademicYear } from '../../domain/repositories/CalendarRepository';
import { isValidYearName, validateYearDates } from '../../domain/value-objects/calendarRules';
import { CalendarErrorCodes, yearDateError } from './calendarErrors';

/** Checks the name format and the date rules before any request. Overlap with other years is left to the backend. */
export function createCreateAcademicYearUseCase(repo: CalendarRepository): UseCase<NewAcademicYear, AcademicYear> {
  return {
    async execute(input) {
      const name = input.name.trim();
      if (!isValidYearName(name)) {
        throw new AppError({
          kind: 'validation', code: CalendarErrorCodes.YEAR_INVALID, message: 'Invalid academic year name.',
          fieldErrors: [{ field: 'name', messages: ['nameFormat'] }],
        });
      }
      const issue = validateYearDates(input.startDate, input.endDate);
      if (issue) throw yearDateError(issue, ['startDate', 'endDate']);
      return repo.createYear({ name, startDate: input.startDate, endDate: input.endDate });
    },
  };
}
