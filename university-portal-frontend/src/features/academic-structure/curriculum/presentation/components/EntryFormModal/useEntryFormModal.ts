import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo, useState } from 'react';
import { useForm, type FieldErrors, type UseFormRegister } from 'react-hook-form';
import { type ErrorView } from '@/shared/presentation/content/describeAppError';
import { applyFieldErrors } from '@/shared/presentation/hooks/applyFieldErrors';
import type { Unit } from '../../../../units';
import type { EditContext } from '../../../application/dto/EditContext';
import type { CurriculumEntry } from '../../../domain/entities/CurriculumEntry';
import { describeCurriculumError } from '../../content/describeCurriculumError';
import { ENTRY_FORM_FIELDS, buildEntryFormSchema, type EntryFormValues } from '../../forms/entryFormSchema';
import { useAddEntry, useUpdateEntry } from '../../hooks/useCurriculum';

export interface EntryFormModel {
  readonly isEdit: boolean;
  readonly register: UseFormRegister<EntryFormValues>;
  readonly errors: FieldErrors<EntryFormValues>;
  readonly isSubmitting: boolean;
  readonly formError: ErrorView | null;
  readonly selectedUnit: Unit | null;
  readonly selectUnit: (unit: Unit | null) => void;
  readonly onSubmit: () => Promise<void>;
}

/** Logic for EntryFormModal: add a unit when `entry` is null, otherwise edit its placement. */
export function useEntryFormModal(entry: CurriculumEntry | null, programmeId: string, context: EditContext, onDone: () => void): EntryFormModel {
  const isEdit = entry !== null;
  const add = useAddEntry();
  const update = useUpdateEntry();
  const [formError, setFormError] = useState<ErrorView | null>(null);
  const [selectedUnit, setSelectedUnit] = useState<Unit | null>(null);
  const schema = useMemo(() => buildEntryFormSchema(isEdit ? 'edit' : 'create', context.programmeDurationYears), [isEdit, context.programmeDurationYears]);
  const form = useForm<EntryFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      unitId: entry?.unitId ?? '',
      studyYear: String(entry?.studyYear ?? 1),
      recommendedSemester: String(entry?.recommendedSemester ?? 1),
      isCompulsory: entry?.isCompulsory ?? true,
    },
  });

  const selectUnit = (unit: Unit | null): void => {
    setSelectedUnit(unit);
    form.setValue('unitId', unit?.id ?? '', { shouldValidate: form.formState.isSubmitted });
  };

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);
    const placement = { studyYear: Number(values.studyYear), recommendedSemester: Number(values.recommendedSemester), isCompulsory: values.isCompulsory };
    try {
      if (entry) await update.mutateAsync({ entryId: entry.id, context, changes: placement });
      else await add.mutateAsync({ programmeId, context, unitId: values.unitId, ...placement });
      onDone();
    } catch (error) {
      if (applyFieldErrors(error, form.setError, ENTRY_FORM_FIELDS) === 0) setFormError(describeCurriculumError(error));
    }
  });

  return { isEdit, register: form.register, errors: form.formState.errors, isSubmitting: form.formState.isSubmitting, formError, selectedUnit, selectUnit, onSubmit };
}
