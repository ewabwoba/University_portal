import { useState } from 'react';
import type { ErrorView } from '@/shared/presentation/content/describeAppError';
import type { EditContext } from '../../../application/dto/EditContext';
import type { CurriculumEntry } from '../../../domain/entities/CurriculumEntry';
import { createsPrerequisiteCycle } from '../../../domain/value-objects/curriculumRules';
import { describeCurriculumError } from '../../content/describeCurriculumError';
import { useSetPrerequisites } from '../../hooks/useCurriculum';

export interface PrerequisiteOption {
  readonly entry: CurriculumEntry;
  readonly checked: boolean;
  /** Unchecked choices that would create a loop are disabled. */
  readonly wouldLoop: boolean;
}

/** Logic for PrerequisitesModal: choose which other entries must be completed first. */
export function usePrerequisitesModal(entry: CurriculumEntry, entries: readonly CurriculumEntry[], context: EditContext, onDone: () => void) {
  const mutation = useSetPrerequisites();
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set(entry.prerequisiteIds));
  const [formError, setFormError] = useState<ErrorView | null>(null);

  const options: PrerequisiteOption[] = entries
    .filter((e) => e.id !== entry.id)
    .sort((a, b) => a.studyYear - b.studyYear || a.recommendedSemester - b.recommendedSemester || a.unitCode.localeCompare(b.unitCode))
    .map((candidate) => {
      const checked = selected.has(candidate.id);
      return { entry: candidate, checked, wouldLoop: !checked && createsPrerequisiteCycle(entries, entry.id, [...selected, candidate.id]) };
    });

  const toggle = (id: string): void =>
    setSelected((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  const save = async (): Promise<void> => {
    setFormError(null);
    try {
      await mutation.mutateAsync({ entryId: entry.id, context, entries, prerequisiteIds: [...selected] });
      onDone();
    } catch (error) {
      setFormError(describeCurriculumError(error));
    }
  };

  return { options, toggle, save, isSaving: mutation.isPending, formError };
}
