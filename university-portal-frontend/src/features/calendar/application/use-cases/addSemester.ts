import type { UseCase } from '@/shared/application/types/UseCase';
import type { AcademicYear, Semester } from '../../domain/entities/AcademicYear';
import type { CalendarRepository } from '../../domain/repositories/CalendarRepository';
import { type SemesterDraft, validateSemester } from '../../domain/value-objects/calendarRules';
import { semesterIssuesError } from './calendarErrors';

export interface AddSemesterInput {
  readonly year: AcademicYear;
  readonly draft: SemesterDraft;
}

/** Applies the calendar rules against the year and its other semesters before sending. */
export function createAddSemesterUseCase(repo: CalendarRepository): UseCase<AddSemesterInput, Semester> {
  return {
    async execute({ year, draft }) {
      const issues = validateSemester(draft, year, year.semesters);
      if (issues.length > 0) throw semesterIssuesError(issues);
      return repo.addSemester(year.id, { ...draft, name: draft.name.trim() });
    },
  };
}
