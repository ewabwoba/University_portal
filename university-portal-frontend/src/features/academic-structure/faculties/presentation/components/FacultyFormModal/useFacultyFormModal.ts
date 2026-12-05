import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, type FieldErrors, type UseFormRegister } from 'react-hook-form';
import { isAppError } from '@/shared/domain/errors/AppError';
import { describeAppError, type ErrorView } from '@/shared/presentation/content/describeAppError';
import { applyFieldErrors } from '@/shared/presentation/hooks/applyFieldErrors';
import { CODE_TAKEN_ERROR } from '../../../../shared/domain/catalogCode';
import type { Faculty } from '../../../domain/entities/Faculty';
import { facultyContent } from '../../content/facultyContent';
import { FACULTY_FORM_FIELDS, createFacultyFormSchema, editFacultyFormSchema, type FacultyFormValues } from '../../forms/facultyFormSchema';
import { useCreateFaculty, useUpdateFaculty } from '../../hooks/useFaculties';

export interface FacultyFormModel {
  readonly isEdit: boolean;
  readonly register: UseFormRegister<FacultyFormValues>;
  readonly errors: FieldErrors<FacultyFormValues>;
  readonly isSubmitting: boolean;
  readonly formError: ErrorView | null;
  readonly onSubmit: () => Promise<void>;
}

/** Logic for FacultyFormModal: create when `faculty` is null, otherwise edit (name only). */
export function useFacultyFormModal(faculty: Faculty | null, onDone: () => void): FacultyFormModel {
  const isEdit = faculty !== null;
  const create = useCreateFaculty();
  const update = useUpdateFaculty();
  const [formError, setFormError] = useState<ErrorView | null>(null);
  const form = useForm<FacultyFormValues>({
    resolver: zodResolver(isEdit ? editFacultyFormSchema : createFacultyFormSchema),
    defaultValues: { campusId: faculty?.campusId ?? '', code: faculty?.code ?? '', name: faculty?.name ?? '' },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);
    try {
      if (faculty) await update.mutateAsync({ id: faculty.id, changes: { name: values.name } });
      else await create.mutateAsync(values);
      onDone();
    } catch (error) {
      if (isAppError(error) && error.code === CODE_TAKEN_ERROR) {
        form.setError('code', { message: facultyContent.validation.codeTaken });
      } else if (applyFieldErrors(error, form.setError, FACULTY_FORM_FIELDS) === 0) {
        setFormError(describeAppError(error));
      }
    }
  });

  return { isEdit, register: form.register, errors: form.formState.errors, isSubmitting: form.formState.isSubmitting, formError, onSubmit };
}
