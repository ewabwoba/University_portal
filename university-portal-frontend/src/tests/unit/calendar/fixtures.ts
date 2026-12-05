import type { AcademicYear, Semester } from '@/features/calendar/domain/entities/AcademicYear';

/** Academic year 2026/2027 with semester 1 (Sep to Dec). Override only what a test cares about. */
export const semester = (over: Partial<Semester> = {}): Semester => ({
  id: 's1', academicYearId: 'y1', sequence: 1, name: 'Semester 1',
  startDate: '2026-09-07', endDate: '2026-12-18',
  registrationOpensAt: '2026-08-17T06:00:00.000Z', registrationClosesAt: '2026-09-18T15:00:00.000Z',
  addDropClosesAt: '2026-09-25T15:00:00.000Z', ...over,
});

export const year = (over: Partial<AcademicYear> = {}): AcademicYear => ({
  id: 'y1', name: '2026/2027', startDate: '2026-09-01', endDate: '2027-08-31', semesters: [semester()], ...over,
});
