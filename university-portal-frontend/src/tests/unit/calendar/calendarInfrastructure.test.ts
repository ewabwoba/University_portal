import { describe, expect, it, vi } from 'vitest';
import { createCalendarApi } from '@/features/calendar/infrastructure/api/calendarApi';
import { toAcademicYear, toCurrentSemester, toDateOnly } from '@/features/calendar/infrastructure/mappers/calendarMapper';
import { calendarContent, translateCalendarMessage } from '@/features/calendar/presentation/content/calendarContent';
import { describeCalendarError } from '@/features/calendar/presentation/content/describeCalendarError';
import { buildSemesterFormSchema } from '@/features/calendar/presentation/forms/semesterFormSchema';
import { buildYearFormSchema } from '@/features/calendar/presentation/forms/yearFormSchema';
import { toIsoFromLocalInput, toLocalInput } from '@/features/calendar/presentation/forms/localDateTime';
import type { HttpClient } from '@/shared/application/ports/HttpClient';
import { AppError } from '@/shared/domain/errors/AppError';
import { applyFieldErrors } from '@/shared/presentation/hooks/applyFieldErrors';
import { semester, year } from './fixtures';

describe('calendarApi', () => {
  it('uses the right endpoints, methods and idempotency', async () => {
    const http = { get: vi.fn(async () => ({})), post: vi.fn(async () => ({})), patch: vi.fn(async () => ({})) } as unknown as HttpClient;
    const api = createCalendarApi(http);
    await api.listYears({ page: 2, limit: 5 });
    await api.currentSemester();
    await api.createYear({ name: '2026/2027', startDate: '2026-09-01', endDate: '2027-08-31' });
    await api.updateYear('y1', { endDate: '2027-09-01' });
    await api.addSemester('y1', { sequence: 1, name: 'S1', startDate: 'a', endDate: 'b', registrationOpensAt: 'c', registrationClosesAt: 'd', addDropClosesAt: null });
    await api.updateSemester('s1', { name: 'X' });
    expect(http.get).toHaveBeenCalledWith('/academic-years', { query: { page: 2, limit: 5 } });
    expect(http.get).toHaveBeenCalledWith('/academic-years/current-semester');
    expect(http.post).toHaveBeenCalledWith('/academic-years', expect.anything(), { idempotent: true });
    expect(http.post).toHaveBeenCalledWith('/academic-years/y1/semesters', expect.anything(), { idempotent: true });
    expect(http.patch).toHaveBeenCalledWith('/academic-years/y1', { endDate: '2027-09-01' });
    expect(http.patch).toHaveBeenCalledWith('/semesters/s1', { name: 'X' });
  });
});

describe('calendarMapper', () => {
  it('keeps date-only values as YYYY-MM-DD and sorts semesters by number', () => {
    const dto = {
      id: 'y1', name: '2026/2027', startDate: '2026-09-01T00:00:00.000Z', endDate: '2027-08-31T00:00:00.000Z',
      semesters: [
        { ...semester({ id: 'b', sequence: 2 }), startDate: '2027-01-11T00:00:00.000Z', endDate: '2027-04-23T00:00:00.000Z' },
        { ...semester({ id: 'a', sequence: 1 }), startDate: '2026-09-07T00:00:00.000Z', endDate: '2026-12-18T00:00:00.000Z' },
      ],
    };
    const mapped = toAcademicYear(dto);
    expect(mapped.startDate).toBe('2026-09-01');
    expect(mapped.semesters.map((s) => [s.sequence, s.startDate])).toEqual([[1, '2026-09-07'], [2, '2027-01-11']]);
    expect(toDateOnly('2026-09-07T00:00:00.000Z')).toBe('2026-09-07');
  });
  it('turns an empty current-semester response into null and keeps the year name otherwise', () => {
    expect(toCurrentSemester(undefined)).toBeNull();
    expect(toCurrentSemester(null)).toBeNull();
    expect(toCurrentSemester({ ...semester(), academicYearName: '2026/2027' })?.academicYearName).toBe('2026/2027');
  });
});

describe('local date-time conversion', () => {
  it('round-trips a local input value through ISO in any time zone', () => {
    const local = '2026-08-17T09:00';
    expect(toLocalInput(toIsoFromLocalInput(local))).toBe(local);
  });
  it('returns an empty string for empty or invalid input', () => {
    expect(toIsoFromLocalInput('')).toBe('');
    expect(toIsoFromLocalInput('garbage')).toBe('');
    expect(toLocalInput(null)).toBe('');
    expect(toLocalInput('garbage')).toBe('');
  });
});

describe('semester form schema', () => {
  const values = {
    sequence: '2', name: 'Semester 2', startDate: '2027-01-11', endDate: '2027-04-23',
    registrationOpensAt: toLocalInput('2026-12-01T06:00:00.000Z'), registrationClosesAt: toLocalInput('2027-01-22T15:00:00.000Z'), addDropClosesAt: '',
  };
  const issues = (v: typeof values, editing = null as ReturnType<typeof semester> | null) => {
    const result = buildSemesterFormSchema(year(), editing).safeParse(v);
    return result.success ? [] : result.error.issues.map((i) => [String(i.path[0]), i.message]);
  };
  it('accepts valid values', () => {
    expect(issues(values)).toEqual([]);
  });
  it('shows plain-language messages on the right fields', () => {
    expect(issues({ ...values, startDate: '2026-12-01' })).toContainEqual(['startDate', calendarContent.validation.semester.overlap]);
    expect(issues({ ...values, registrationClosesAt: values.registrationOpensAt })).toContainEqual(['registrationClosesAt', calendarContent.validation.semester.registrationOrder]);
    expect(issues({ ...values, name: ' ' })).toContainEqual(['name', calendarContent.validation.nameRequired]);
  });
  it('does not let an existing add/drop deadline be cleared on edit', () => {
    expect(issues({ ...values, sequence: '1', startDate: '2026-09-07', endDate: '2026-12-18', registrationOpensAt: toLocalInput('2026-08-17T06:00:00.000Z'), registrationClosesAt: toLocalInput('2026-09-18T15:00:00.000Z') }, semester()))
      .toContainEqual(['addDropClosesAt', calendarContent.validation.addDropRequired]);
  });
});

describe('year form schema', () => {
  const run = (mode: 'create' | 'edit', v: { name: string; startDate: string; endDate: string }) => {
    const r = buildYearFormSchema(mode, mode === 'edit' ? year() : null).safeParse(v);
    return r.success ? [] : r.error.issues.map((i) => String(i.path[0]));
  };
  it('checks the name only on create', () => {
    expect(run('create', { name: '2026/2028', startDate: '2026-09-01', endDate: '2027-08-31' })).toEqual(['name']);
    expect(run('edit', { name: 'ignored', startDate: '2026-09-01', endDate: '2027-08-31' })).toEqual([]);
  });
  it('blocks edited dates that would orphan a semester', () => {
    expect(run('edit', { name: '2026/2027', startDate: '2026-10-01', endDate: '2027-08-31' })).toEqual(['startDate']);
  });
});

describe('messages', () => {
  it('translates rule codes and leaves other text untouched', () => {
    expect(translateCalendarMessage('overlap')).toBe(calendarContent.validation.semester.overlap);
    expect(translateCalendarMessage('Something from the server')).toBe('Something from the server');
  });
  it('explains known backend codes', () => {
    expect(describeCalendarError(new AppError({ kind: 'conflict', code: 'ACADEMIC_YEAR_OVERLAP', message: 'x' })).message).toMatch(/overlap another academic year/);
    expect(describeCalendarError(new AppError({ kind: 'forbidden', message: 'x' })).message).toMatch(/permission/);
  });
  it('applyFieldErrors uses the translate option when given', () => {
    const setError = vi.fn();
    const error = new AppError({ kind: 'validation', message: 'x', fieldErrors: [{ field: 'startDate', messages: ['overlap'] }] });
    expect(applyFieldErrors(error, setError, ['startDate'], translateCalendarMessage)).toBe(1);
    expect(setError).toHaveBeenCalledWith('startDate', { message: calendarContent.validation.semester.overlap });
  });
});
