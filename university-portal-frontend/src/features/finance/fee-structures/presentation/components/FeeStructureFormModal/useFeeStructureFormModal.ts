import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useFieldArray, useForm, useWatch, type Path } from 'react-hook-form';
import { useCampusOptions, type Programme } from '@/features/academic-structure';
import { describeAppError, type ErrorView } from '@/shared/presentation/content/describeAppError';
import { applyFieldErrors } from '@/shared/presentation/hooks/applyFieldErrors';
import { totalOf, validateFeeStructure } from '../../../domain/value-objects/feeStructureRules';
import { feeStructureContent } from '../../content/feeStructureContent';
import { feeStructureFormSchema, type FeeStructureFormValues } from '../../forms/feeStructureFormSchema';
import { useCreateFeeStructure } from '../../hooks/useFeeStructures';

const translate = (message: string): string =>
  (feeStructureContent.validation.issue as Readonly<Record<string, string>>)[message] ?? message;

/** Logic for FeeStructureFormModal: pick the dimensions, build the item list, create the structure. */
export function useFeeStructureFormModal(onDone: () => void) {
  const create = useCreateFeeStructure();
  const campuses = useCampusOptions();
  const [programme, setProgramme] = useState<Programme | null>(null);
  const [formError, setFormError] = useState<ErrorView | null>(null);
  const form = useForm<FeeStructureFormValues>({
    resolver: zodResolver(feeStructureFormSchema),
    defaultValues: { programmeId: '', semesterId: '', category: '', campusId: '', items: [{ name: '', amount: '' }] },
  });
  const items = useFieldArray({ control: form.control, name: 'items' });
  const watched = useWatch({ control: form.control });
  const total = totalOf(validateFeeStructure({
    programmeId: '', semesterId: '', category: '',
    items: (watched.items ?? []).map((row) => ({ name: row?.name ?? '', amount: row?.amount ?? '' })),
  }).items);

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);
    try {
      await create.mutateAsync(values);
      onDone();
    } catch (error) {
      const known: Path<FeeStructureFormValues>[] = [
        'programmeId', 'semesterId', 'category',
        ...values.items.flatMap((_, i) => [`items.${i}.name`, `items.${i}.amount`] as Path<FeeStructureFormValues>[]),
      ];
      if (applyFieldErrors(error, form.setError, known, translate) === 0) setFormError(describeAppError(error));
    }
  });

  return {
    form,
    items,
    total,
    programme,
    selectProgramme: (next: Programme | null): void => {
      setProgramme(next);
      form.setValue('programmeId', next?.id ?? '', { shouldValidate: form.formState.isSubmitted });
    },
    campusOptions: (campuses.data ?? []).map((campus) => ({ value: campus.id, label: campus.name })),
    formError,
    isSubmitting: form.formState.isSubmitting,
    onSubmit,
  };
}
