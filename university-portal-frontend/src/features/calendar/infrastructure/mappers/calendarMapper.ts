import type { AcademicYear, CurrentSemester, Semester } from '../../domain/entities/AcademicYear';
import type { AcademicYearDto, CurrentSemesterDto, SemesterDto } from '../api/calendarApi';

const DATE_ONLY_LENGTH = 10;

/** `2026-09-07T00:00:00.000Z` -> `2026-09-07`. The backend stores date-only values at midnight UTC. */
export const toDateOnly = (value: string): string => value.slice(0, DATE_ONLY_LENGTH);

export const toSemester = (dto: SemesterDto): Semester => ({
  id: dto.id,
  academicYearId: dto.academicYearId,
  sequence: dto.sequence,
  name: dto.name,
  startDate: toDateOnly(dto.startDate),
  endDate: toDateOnly(dto.endDate),
  registrationOpensAt: dto.registrationOpensAt,
  registrationClosesAt: dto.registrationClosesAt,
  addDropClosesAt: dto.addDropClosesAt ?? null,
});

export const toAcademicYear = (dto: AcademicYearDto): AcademicYear => ({
  id: dto.id,
  name: dto.name,
  startDate: toDateOnly(dto.startDate),
  endDate: toDateOnly(dto.endDate),
  semesters: [...dto.semesters].map(toSemester).sort((a, b) => a.sequence - b.sequence),
});

export const toCurrentSemester = (dto: CurrentSemesterDto | null | undefined): CurrentSemester | null =>
  dto ? { ...toSemester(dto), academicYearName: dto.academicYearName } : null;
