import type { UseCase } from '@/shared/application/types/UseCase';
import { AppError } from '@/shared/domain/errors/AppError';
import type { CurriculumEntry } from '../../domain/entities/CurriculumEntry';
import type { CurriculumRepository } from '../../domain/repositories/CurriculumRepository';
import { createsPrerequisiteCycle, MAX_PREREQUISITES } from '../../domain/value-objects/curriculumRules';
import type { EditContext } from '../dto/EditContext';
import { assertEditable, CurriculumErrorCodes } from './curriculumErrors';

export interface SetPrerequisitesInput {
  readonly entryId: string;
  readonly context: EditContext;
  /** Every entry of the version, used to check ids and loops before sending. */
  readonly entries: readonly CurriculumEntry[];
  readonly prerequisiteIds: readonly string[];
}

/** Replaces an entry's prerequisites after checking: same version, not itself, at most 30, no loop. */
export function createSetPrerequisitesUseCase(repo: CurriculumRepository): UseCase<SetPrerequisitesInput, void> {
  return {
    async execute({ entryId, context, entries, prerequisiteIds }) {
      assertEditable(context);
      const unique = [...new Set(prerequisiteIds)];
      const known = new Set(entries.map((e) => e.id));
      if (unique.length > MAX_PREREQUISITES || unique.includes(entryId) || unique.some((id) => !known.has(id))) {
        throw new AppError({ kind: 'validation', code: CurriculumErrorCodes.PREREQUISITE_INVALID, message: 'Invalid prerequisites.' });
      }
      if (createsPrerequisiteCycle(entries, entryId, unique)) {
        throw new AppError({ kind: 'conflict', code: CurriculumErrorCodes.PREREQUISITE_CYCLE, message: 'Prerequisites form a loop.' });
      }
      await repo.setPrerequisites(entryId, unique);
    },
  };
}
