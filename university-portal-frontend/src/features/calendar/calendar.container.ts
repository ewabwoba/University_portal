import { httpClient } from '@/shared/infrastructure/http/httpClient';
import { createAddSemesterUseCase } from './application/use-cases/addSemester';
import { createCreateAcademicYearUseCase } from './application/use-cases/createAcademicYear';
import { createGetCurrentSemesterUseCase } from './application/use-cases/getCurrentSemester';
import { createListAcademicYearsUseCase } from './application/use-cases/listAcademicYears';
import { createUpdateAcademicYearUseCase } from './application/use-cases/updateAcademicYear';
import { createUpdateSemesterUseCase } from './application/use-cases/updateSemester';
import { createCalendarApi } from './infrastructure/api/calendarApi';
import { HttpCalendarRepository } from './infrastructure/repositories/HttpCalendarRepository';

const repository = new HttpCalendarRepository(createCalendarApi(httpClient));

export const calendarContainer = {
  listYears: createListAcademicYearsUseCase(repository),
  currentSemester: createGetCurrentSemesterUseCase(repository),
  createYear: createCreateAcademicYearUseCase(repository),
  updateYear: createUpdateAcademicYearUseCase(repository),
  addSemester: createAddSemesterUseCase(repository),
  updateSemester: createUpdateSemesterUseCase(repository),
} as const;
