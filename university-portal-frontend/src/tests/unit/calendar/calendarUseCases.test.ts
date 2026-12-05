import { describe, expect, it, vi } from 'vitest';
import { createAddSemesterUseCase } from '@/features/calendar/application/use-cases/addSemester';
import { createCreateAcademicYearUseCase } from '@/features/calendar/application/use-cases/createAcademicYear';
import { createUpdateAcademicYearUseCase } from '@/features/calendar/application/use-cases/updateAcademicYear';
import { createUpdateSemesterUseCase } from '@/features/calendar/application/use-cases/updateSemester';
import type { CalendarRepository } from '@/features/calendar/domain/repositories/CalendarRepository';
import { AppError } from '@/shared/domain/errors/AppError';
import { semester, year } from './fixtures';

const repo = (): CalendarRepository => ({
  listYears: vi.fn(), currentSemester: vi.fn(),
  createYear: vi.fn(async () => year()), updateYear: vi.fn(async () => year()),
  addSemester: vi.fn(async () => semester()), updateSemester: vi.fn(async () => semester()),
});

describe('createAcademicYear', () => {
  it('trims the name and sends valid input', async () => {
    const r = repo();
    await createCreateAcademicYearUseCase(r).execute({ name: ' 2026/2027 ', startDate: '2026-09-01', endDate: '2027-08-31' });
    expect(r.createYear).toHaveBeenCalledWith({ name: '2026/2027', startDate: '2026-09-01', endDate: '2027-08-31' });
  });
  it.each([
    ['a non-consecutive name', { name: '2026/2028' }],
    ['end before start', { endDate: '2026-08-01' }],
    ['a year over 400 days', { endDate: '2027-12-31' }],
  ])('rejects %s without calling the API', async (_l, over) => {
    const r = repo();
    await expect(createCreateAcademicYearUseCase(r).execute({ name: '2026/2027', startDate: '2026-09-01', endDate: '2027-08-31', ...over })).rejects.toBeInstanceOf(AppError);
    expect(r.createYear).not.toHaveBeenCalled();
  });
});

describe('updateAcademicYear', () => {
  it('merges changes with the current dates and sends both', async () => {
    const r = repo();
    await createUpdateAcademicYearUseCase(r).execute({ year: year(), changes: { endDate: '2027-09-15' } });
    expect(r.updateYear).toHaveBeenCalledWith('y1', { startDate: '2026-09-01', endDate: '2027-09-15' });
  });
  it('rejects dates that would leave a semester outside the year', async () => {
    const r = repo();
    await expect(createUpdateAcademicYearUseCase(r).execute({ year: year(), changes: { startDate: '2026-10-01' } })).rejects.toMatchObject({ code: 'ACADEMIC_YEAR_INVALID' });
    expect(r.updateYear).not.toHaveBeenCalled();
  });
});

describe('addSemester and updateSemester', () => {
  const draft = {
    sequence: 2, name: ' Semester 2 ', startDate: '2027-01-11', endDate: '2027-04-23',
    registrationOpensAt: '2026-12-01T06:00:00.000Z', registrationClosesAt: '2027-01-22T15:00:00.000Z', addDropClosesAt: null,
  };
  it('adds a valid semester with a trimmed name', async () => {
    const r = repo();
    await createAddSemesterUseCase(r).execute({ year: year(), draft });
    expect(r.addSemester).toHaveBeenCalledWith('y1', { ...draft, name: 'Semester 2' });
  });
  it('rejects an overlapping semester with field errors and does not call the API', async () => {
    const r = repo();
    const error = await createAddSemesterUseCase(r).execute({ year: year(), draft: { ...draft, startDate: '2026-12-01' } }).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(AppError);
    expect((error as AppError).fieldErrors[0]).toEqual({ field: 'startDate', messages: ['overlap'] });
    expect(r.addSemester).not.toHaveBeenCalled();
  });
  it('validates an edit against the merged semester, ignoring itself', async () => {
    const r = repo();
    await createUpdateSemesterUseCase(r).execute({ year: year(), semester: semester(), changes: { name: 'Autumn' } });
    expect(r.updateSemester).toHaveBeenCalledWith('s1', { name: 'Autumn' });
    await expect(createUpdateSemesterUseCase(r).execute({ year: year(), semester: semester(), changes: { endDate: '2027-09-30' } })).rejects.toBeInstanceOf(AppError);
  });
});
