import { describe, expect, it } from 'vitest';
import {
  freeSequences, isValidYearName, semesterPhase, semestersOutsideYear, validateSemester, validateYearDates, type SemesterDraft,
} from '@/features/calendar/domain/value-objects/calendarRules';
import { semester, year } from './fixtures';

const draft = (over: Partial<SemesterDraft> = {}): SemesterDraft => ({
  sequence: 2, name: 'Semester 2', startDate: '2027-01-11', endDate: '2027-04-23',
  registrationOpensAt: '2026-12-01T06:00:00.000Z', registrationClosesAt: '2027-01-22T15:00:00.000Z', addDropClosesAt: null, ...over,
});
const codes = (d: SemesterDraft, siblings = year().semesters, ignoreId?: string) =>
  validateSemester(d, year(), siblings, ignoreId).map((i) => i.code);

describe('year name and dates', () => {
  it('requires two consecutive years', () => {
    expect(['2026/2027', ' 2026/2027 ', '2026/2028', '2026-2027', '26/27'].map(isValidYearName)).toEqual([true, true, false, false, false]);
  });
  it('rejects end before start, bad dates and years over 400 days', () => {
    expect(validateYearDates('2026-09-01', '2027-08-31')).toBeNull();
    expect(validateYearDates('2026-09-01', '2026-09-01')).toBe('endBeforeStart');
    expect(validateYearDates('2026-09-01', 'nope')).toBe('dateInvalid');
    // Exactly 400 days is allowed (the backend rule is "longer than 400"); 401 is not.
    expect(validateYearDates('2026-01-01', '2027-02-05')).toBeNull();
    expect(validateYearDates('2026-01-01', '2027-02-06')).toBe('tooLong');
  });
  it('detects semesters that would fall outside changed year dates', () => {
    expect(semestersOutsideYear(year().semesters, '2026-09-01', '2027-08-31')).toBe(false);
    expect(semestersOutsideYear(year().semesters, '2026-09-10', '2027-08-31')).toBe(true);
    expect(semestersOutsideYear(year().semesters, '2026-09-01', '2026-12-01')).toBe(true);
  });
});

describe('validateSemester', () => {
  it('accepts a valid semester', () => {
    expect(codes(draft())).toEqual([]);
  });
  it('allows a semester to start the day the previous one ends (exclusive boundary)', () => {
    expect(codes(draft({ startDate: '2026-12-18' }))).toEqual([]);
    expect(codes(draft({ startDate: '2026-12-17' }))).toEqual(['overlap']);
  });
  it('rejects dates outside the academic year or ending before they start', () => {
    expect(codes(draft({ startDate: '2026-08-31' }))).toContain('outsideYear');
    expect(codes(draft({ endDate: '2027-09-01' }))).toContain('outsideYear');
    expect(codes(draft({ endDate: '2027-01-11' }))).toContain('endBeforeStart');
  });
  it('checks the registration window against opening and the semester end', () => {
    expect(codes(draft({ registrationClosesAt: '2026-12-01T06:00:00.000Z' }))).toEqual(['registrationOrder']);
    expect(codes(draft({ registrationClosesAt: '2027-04-23T00:00:01.000Z' }))).toEqual(['registrationPastEnd']);
    expect(codes(draft({ registrationClosesAt: '2027-04-23T00:00:00.000Z' }))).toEqual([]);
  });
  it('keeps the add/drop deadline between registration opening and the end', () => {
    expect(codes(draft({ addDropClosesAt: '2026-11-30T00:00:00.000Z' }))).toEqual(['addDropOutOfRange']);
    expect(codes(draft({ addDropClosesAt: '2027-04-24T00:00:00.000Z' }))).toEqual(['addDropOutOfRange']);
    expect(codes(draft({ addDropClosesAt: '2027-02-05T00:00:00.000Z' }))).toEqual([]);
  });
  it('rejects bad or taken semester numbers, but not the semester being edited', () => {
    expect(codes(draft({ sequence: 0 }))).toEqual(['sequenceInvalid']);
    expect(codes(draft({ sequence: 7 }))).toEqual(['sequenceInvalid']);
    expect(codes(draft({ sequence: 1 }))).toEqual(['sequenceTaken']);
    expect(codes(draft({ sequence: 1, startDate: '2026-09-07', endDate: '2026-12-18', registrationClosesAt: '2026-09-18T15:00:00.000Z', registrationOpensAt: '2026-08-17T06:00:00.000Z' }), year().semesters, 's1')).toEqual([]);
  });
  it('reports invalid dates against the right field', () => {
    expect(validateSemester(draft({ startDate: '' }), year(), [])[0]).toEqual({ code: 'dateInvalid', field: 'startDate' });
    expect(validateSemester(draft({ registrationOpensAt: '' }), year(), [])[0]).toEqual({ code: 'dateInvalid', field: 'registrationOpensAt' });
  });
});

describe('freeSequences', () => {
  it('lists the unused numbers 1 to 6', () => {
    expect(freeSequences([semester(), semester({ id: 's3', sequence: 3 })])).toEqual([2, 4, 5, 6]);
  });
});

describe('semesterPhase', () => {
  const s = semester();
  it.each([
    ['2026-08-01T12:00:00Z', 'upcoming'],
    ['2026-08-20T12:00:00Z', 'registrationOpen'],
    ['2026-09-07T00:00:00Z', 'inProgress'],
    ['2026-09-10T12:00:00Z', 'inProgress'],
    ['2026-12-18T23:00:00Z', 'inProgress'],
    ['2026-12-19T00:00:00Z', 'ended'],
  ])('at %s the semester is %s', (at, expected) => {
    expect(semesterPhase(s, new Date(at))).toBe(expected);
  });
});
