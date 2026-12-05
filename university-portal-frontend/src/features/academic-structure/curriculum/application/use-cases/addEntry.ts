import type { UseCase } from '@/shared/application/types/UseCase';
import type { CurriculumRepository } from '../../domain/repositories/CurriculumRepository';
import { isValidSemester, isValidStudyYear, MAX_SEMESTER_IN_YEAR } from '../../domain/value-objects/curriculumRules';
import type { EditContext } from '../dto/EditContext';
import { assertEditable, invalidField } from './curriculumErrors';

export interface AddEntryInput {
  readonly programmeId: string;
  readonly context: EditContext;
  readonly unitId: string;
  readonly studyYear: number;
  readonly recommendedSemester: number;
  readonly isCompulsory: boolean;
}

/** Validates version, unit, year (within the programme length) and semester, then adds the unit. */
export function createAddEntryUseCase(repo: CurriculumRepository): UseCase<AddEntryInput, void> {
  return {
    async execute({ programmeId, context, unitId, studyYear, recommendedSemester, isCompulsory }) {
      assertEditable(context);
      if (!unitId) throw invalidField('unitId', 'Select a unit.');
      if (!isValidStudyYear(studyYear, context.programmeDurationYears)) {
        throw invalidField('studyYear', `Study year must be 1 to ${context.programmeDurationYears}.`);
      }
      if (!isValidSemester(recommendedSemester)) {
        throw invalidField('recommendedSemester', `Semester must be 1 to ${MAX_SEMESTER_IN_YEAR}.`);
      }
      await repo.addEntry(programmeId, { unitId, studyYear, recommendedSemester, isCompulsory, curriculumVersion: context.curriculumVersion });
    },
  };
}
