import type { UseCase } from '@/shared/application/types/UseCase';
import type { CurriculumRepository } from '../../domain/repositories/CurriculumRepository';
import type { EditContext } from '../dto/EditContext';
import { assertEditable } from './curriculumErrors';

export interface RemoveEntryInput {
  readonly entryId: string;
  readonly context: EditContext;
}

export function createRemoveEntryUseCase(repo: CurriculumRepository): UseCase<RemoveEntryInput, void> {
  return {
    async execute({ entryId, context }) {
      assertEditable(context);
      await repo.removeEntry(entryId);
    },
  };
}
