import type { UseCase } from '@/shared/application/types/UseCase';
import type { CurrentSemester } from '../../domain/entities/AcademicYear';
import type { CalendarRepository } from '../../domain/repositories/CalendarRepository';

/** The semester in progress today, or null between semesters. */
export function createGetCurrentSemesterUseCase(repo: CalendarRepository): UseCase<void, CurrentSemester | null> {
  return { execute: () => repo.currentSemester() };
}
