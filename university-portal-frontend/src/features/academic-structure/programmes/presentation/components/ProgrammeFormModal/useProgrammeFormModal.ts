import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, type FieldErrors, type UseFormRegister } from 'react-hook-form';
import { isAppError } from '@/shared/domain/errors/AppError';
import { describeAppError, type ErrorView } from '@/shared/presentation/content/describeAppError';
import { applyFieldErrors } from '@/shared/presentation/hooks/applyFieldErrors';
import type { Department } from '../../../../departments';
import { CODE_TAKEN_ERROR } from '../../../../shared/domain/catalogCode';
import type { Programme } from '../../../domain/entities/Programme';
import { isAwardType } from '../../../domain/value-objects/programmeRules';
import { programmeContent } from '../../content/programmeContent';
import { PROGRAMME_FORM_FIELDS, createProgrammeFormSchema, editProgrammeFormSchema, type ProgrammeFormValues } from '../../forms/programmeFormSchema';
import { useCreateProgramme, useUpdateProgramme } from '../../hooks/useProgrammes';

export interface ProgrammeFormModel {
  readonly isEdit: boolean;
  readonly register: UseFormRegister<ProgrammeFormValues>;
  readonly errors: FieldErrors<ProgrammeFormValues>;
  readonly isSubmitting: boolean;
  readonly formError: ErrorView | null;
  readonly selectedDepartment: Department | null;
  readonly selectDepartment: (department: Department | null) => void;
  readonly onSubmit: () => Promise<void>;
}

/** Logic for ProgrammeFormModal: create when `programme` is null, otherwise edit (name and duration). */
export function useProgrammeFormModal(programme: Programme | null, onDone: () => void): ProgrammeFormModel {
  const isEdit = programme !== null;
  const create = useCreateProgramme();
  const update = useUpdateProgramme();
  const [formError, setFormError] = useState<ErrorView | null>(null);
  const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null);
  const form = useForm<ProgrammeFormValues>({
    resolver: zodResolver(isEdit ? editProgrammeFormSchema : createProgrammeFormSchema),
    defaultValues: {
      departmentId: programme?.departmentId ?? '',
      code: programme?.code ?? '',
      name: programme?.name ?? '',
      awardType: programme?.awardType ?? '',
      durationYears: programme ? String(programme.durationYears) : '',
    },
  });

  const selectDepartment = (department: Department | null): void => {
    setSelectedDepartment(department);
    form.setValue('departmentId', department?.id ?? '', { shouldValidate: form.formState.isSubmitted });
  };

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);
    const durationYears = Number(values.durationYears);
    try {
      if (programme) {
        await update.mutateAsync({ id: programme.id, changes: { name: values.name, durationYears } });
      } else if (isAwardType(values.awardType)) {
        await create.mutateAsync({ departmentId: values.departmentId, code: values.code, name: values.name, awardType: values.awardType, durationYears });
      }
      onDone();
    } catch (error) {
      if (isAppError(error) && error.code === CODE_TAKEN_ERROR) {
        form.setError('code', { message: programmeContent.validation.codeTaken });
      } else if (applyFieldErrors(error, form.setError, PROGRAMME_FORM_FIELDS) === 0) {
        setFormError(describeAppError(error));
      }
    }
  });

  return { isEdit, register: form.register, errors: form.formState.errors, isSubmitting: form.formState.isSubmitting, formError, selectedDepartment, selectDepartment, onSubmit };
}
