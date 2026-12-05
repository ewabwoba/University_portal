import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, type FieldErrors, type UseFormRegister } from 'react-hook-form';
import { isAppError } from '@/shared/domain/errors/AppError';
import { describeAppError, type ErrorView } from '@/shared/presentation/content/describeAppError';
import { applyFieldErrors } from '@/shared/presentation/hooks/applyFieldErrors';
import { CODE_TAKEN_ERROR } from '../../../../shared/domain/catalogCode';
import type { Unit } from '../../../domain/entities/Unit';
import { unitContent } from '../../content/unitContent';
import { UNIT_FORM_FIELDS, createUnitFormSchema, editUnitFormSchema, type UnitFormValues } from '../../forms/unitFormSchema';
import { useCreateUnit, useUpdateUnit } from '../../hooks/useUnits';

export interface UnitFormModel {
  readonly isEdit: boolean;
  readonly register: UseFormRegister<UnitFormValues>;
  readonly errors: FieldErrors<UnitFormValues>;
  readonly isSubmitting: boolean;
  readonly formError: ErrorView | null;
  readonly onSubmit: () => Promise<void>;
}

/** Logic for UnitFormModal: create when `unit` is null, otherwise edit (name and credit points). */
export function useUnitFormModal(unit: Unit | null, onDone: () => void): UnitFormModel {
  const isEdit = unit !== null;
  const create = useCreateUnit();
  const update = useUpdateUnit();
  const [formError, setFormError] = useState<ErrorView | null>(null);
  const form = useForm<UnitFormValues>({
    resolver: zodResolver(isEdit ? editUnitFormSchema : createUnitFormSchema),
    defaultValues: { code: unit?.code ?? '', name: unit?.name ?? '', creditPoints: unit ? String(unit.creditPoints) : '' },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);
    const creditPoints = Number(values.creditPoints);
    try {
      if (unit) await update.mutateAsync({ id: unit.id, changes: { name: values.name, creditPoints } });
      else await create.mutateAsync({ code: values.code, name: values.name, creditPoints });
      onDone();
    } catch (error) {
      if (isAppError(error) && error.code === CODE_TAKEN_ERROR) {
        form.setError('code', { message: unitContent.validation.codeTaken });
      } else if (applyFieldErrors(error, form.setError, UNIT_FORM_FIELDS) === 0) {
        setFormError(describeAppError(error));
      }
    }
  });

  return { isEdit, register: form.register, errors: form.formState.errors, isSubmitting: form.formState.isSubmitting, formError, onSubmit };
}
