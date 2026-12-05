/** Public API of the calendar feature. */
export { CalendarPage } from './presentation/pages/CalendarPage';
export { useAcademicYears, useCurrentSemester } from './presentation/hooks/useCalendar';
export type { AcademicYear, CurrentSemester, Semester } from './domain/entities/AcademicYear';
export { SemesterSelect } from './presentation/components/SemesterSelect';
export { useSemesterOptions } from './presentation/hooks/useCalendar';
