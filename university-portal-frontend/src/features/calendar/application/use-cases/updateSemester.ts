import type { UseCase } from '@/shared/application/types/UseCase';
import type { AcademicYear, Semester } from '../../domain/entities/AcademicYear';
import type { CalendarRepository, SemesterChanges } from '../../domain/repositories/CalendarRepository';
import { validateSemester } from '../../domain/value-objects/calendarRules';
import { semesterIssuesError } from './calendarErrors';

export interface UpdateSemesterInput {
  readonly year: AcademicYear;
  readonly semester: Semester;
  readonly changes: SemesterChanges;
}

/** Merges the changes into the semester, validates the result (ignoring itself), then sends only the changes. */
export function createUpdateSemesterUseCase(repo: CalendarRepository): UseCase<UpdateSemesterInput, Semester> {
  return {
    async execute({ year, semester, changes }) {
      const merged = {
        sequence: semester.sequence,
        name: changes.name ?? semester.name,
        startDate: changes.startDate ?? semester.startDate,
        endDate: changes.endDate ?? semester.endDate,
        registrationOpensAt: changes.registrationOpensAt ?? semester.registrationOpensAt,
        registrationClosesAt: changes.registrationClosesAt ?? semester.registrationClosesAt,
        addDropClosesAt: changes.addDropClosesAt ?? semester.addDropClosesAt,
      };
      const issues = validateSemester(merged, year, year.semesters, semester.id);
      if (issues.length > 0) throw semesterIssuesError(issues);
      const name = changes.name?.trim();
      return repo.updateSemester(semester.id, { ...changes, ...(name ? { name } : {}) });
    },
  };
}
