import type { UseCase } from '@/shared/application/types/UseCase';
import type { CurriculumRepository, EntryChanges } from '../../domain/repositories/CurriculumRepository';
import { isValidSemester, isValidStudyYear, MAX_SEMESTER_IN_YEAR } from '../../domain/value-objects/curriculumRules';
import type { EditContext } from '../dto/EditContext';
import { assertEditable, invalidField } from './curriculumErrors';

export interface UpdateEntryInput {
  readonly entryId: string;
  readonly context: EditContext;
  readonly changes: EntryChanges;
}

/** Re-places a unit (year, semester) or flips compulsory/elective. The unit itself cannot change. */
export function createUpdateEntryUseCase(repo: CurriculumRepository): UseCase<UpdateEntryInput, void> {
  return {
    async execute({ entryId, context, changes }) {
      assertEditable(context);
      if (changes.studyYear !== undefined && !isValidStudyYear(changes.studyYear, context.programmeDurationYears)) {
        throw invalidField('studyYear', `Study year must be 1 to ${context.programmeDurationYears}.`);
      }
      if (changes.recommendedSemester !== undefined && !isValidSemester(changes.recommendedSemester)) {
        throw invalidField('recommendedSemester', `Semester must be 1 to ${MAX_SEMESTER_IN_YEAR}.`);
      }
      await repo.updateEntry(entryId, changes);
    },
  };
}
