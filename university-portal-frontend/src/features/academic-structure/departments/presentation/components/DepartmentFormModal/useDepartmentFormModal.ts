import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, type FieldErrors, type UseFormRegister } from 'react-hook-form';
import { isAppError } from '@/shared/domain/errors/AppError';
import { describeAppError, type ErrorView } from '@/shared/presentation/content/describeAppError';
import { applyFieldErrors } from '@/shared/presentation/hooks/applyFieldErrors';
import { CODE_TAKEN_ERROR } from '../../../../shared/domain/catalogCode';
import type { Faculty } from '../../../../faculties';
import type { Department } from '../../../domain/entities/Department';
import { departmentContent } from '../../content/departmentContent';
import { DEPARTMENT_FORM_FIELDS, createDepartmentFormSchema, editDepartmentFormSchema, type DepartmentFormValues } from '../../forms/departmentFormSchema';
import { useCreateDepartment, useUpdateDepartment } from '../../hooks/useDepartments';

export interface DepartmentFormModel {
  readonly isEdit: boolean;
  readonly register: UseFormRegister<DepartmentFormValues>;
  readonly errors: FieldErrors<DepartmentFormValues>;
  readonly isSubmitting: boolean;
  readonly formError: ErrorView | null;
  readonly selectedFaculty: Faculty | null;
  readonly selectFaculty: (faculty: Faculty | null) => void;
  readonly onSubmit: () => Promise<void>;
}

/** Logic for DepartmentFormModal: create when `department` is null, otherwise edit (name only). */
export function useDepartmentFormModal(department: Department | null, onDone: () => void): DepartmentFormModel {
  const isEdit = department !== null;
  const create = useCreateDepartment();
  const update = useUpdateDepartment();
  const [formError, setFormError] = useState<ErrorView | null>(null);
  const [selectedFaculty, setSelectedFaculty] = useState<Faculty | null>(null);
  const form = useForm<DepartmentFormValues>({
    resolver: zodResolver(isEdit ? editDepartmentFormSchema : createDepartmentFormSchema),
    defaultValues: { facultyId: department?.facultyId ?? '', code: department?.code ?? '', name: department?.name ?? '' },
  });

  const selectFaculty = (faculty: Faculty | null): void => {
    setSelectedFaculty(faculty);
    form.setValue('facultyId', faculty?.id ?? '', { shouldValidate: form.formState.isSubmitted });
  };

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);
    try {
      if (department) await update.mutateAsync({ id: department.id, changes: { name: values.name } });
      else await create.mutateAsync(values);
      onDone();
    } catch (error) {
      if (isAppError(error) && error.code === CODE_TAKEN_ERROR) {
        form.setError('code', { message: departmentContent.validation.codeTaken });
      } else if (applyFieldErrors(error, form.setError, DEPARTMENT_FORM_FIELDS) === 0) {
        setFormError(describeAppError(error));
      }
    }
  });

  return { isEdit, register: form.register, errors: form.formState.errors, isSubmitting: form.formState.isSubmitting, formError, selectedFaculty, selectFaculty, onSubmit };
}
