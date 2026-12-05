import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, type FieldErrors, type UseFormRegister } from 'react-hook-form';
import { isAppError } from '@/shared/domain/errors/AppError';
import { applyFieldErrors } from '@/shared/presentation/hooks/applyFieldErrors';
import { describeAppError, type ErrorView } from '@/shared/presentation/content/describeAppError';
import { CODE_TAKEN_ERROR } from '../../../../shared/domain/catalogCode';
import type { Campus } from '../../../domain/entities/Campus';
import { campusContent } from '../../content/campusContent';
import {
  CAMPUS_FORM_FIELDS,
  createCampusFormSchema,
  editCampusFormSchema,
  type CampusFormValues,
} from '../../forms/campusFormSchema';
import { useCreateCampus, useUpdateCampus } from '../../hooks/useCampuses';

export interface CampusFormModel {
  readonly isEdit: boolean;
  readonly register: UseFormRegister<CampusFormValues>;
  readonly errors: FieldErrors<CampusFormValues>;
  readonly isSubmitting: boolean;
  readonly formError: ErrorView | null;
  readonly onSubmit: () => Promise<void>;
}

/** Logic for CampusFormModal: create when `campus` is null, otherwise edit. */
export function useCampusFormModal(campus: Campus | null, onDone: () => void): CampusFormModel {
  const isEdit = campus !== null;
  const create = useCreateCampus();
  const update = useUpdateCampus();
  const [formError, setFormError] = useState<ErrorView | null>(null);
  const form = useForm<CampusFormValues>({
    resolver: zodResolver(isEdit ? editCampusFormSchema : createCampusFormSchema),
    defaultValues: { code: campus?.code ?? '', name: campus?.name ?? '', location: campus?.location ?? '' },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);
    try {
      if (campus) {
        await update.mutateAsync({ id: campus.id, changes: { name: values.name, location: values.location } });
      } else {
        await create.mutateAsync(values);
      }
      onDone();
    } catch (error) {
      if (isAppError(error) && error.code === CODE_TAKEN_ERROR) {
        form.setError('code', { message: campusContent.validation.codeTaken });
      } else if (applyFieldErrors(error, form.setError, CAMPUS_FORM_FIELDS) === 0) {
        setFormError(describeAppError(error));
      }
    }
  });

  return { isEdit, register: form.register, errors: form.formState.errors, isSubmitting: form.formState.isSubmitting, formError, onSubmit };
}
