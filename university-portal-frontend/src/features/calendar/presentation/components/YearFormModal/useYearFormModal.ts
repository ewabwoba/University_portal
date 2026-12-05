import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo, useState } from 'react';
import { useForm, type FieldErrors, type UseFormRegister } from 'react-hook-form';
import type { ErrorView } from '@/shared/presentation/content/describeAppError';
import { applyFieldErrors } from '@/shared/presentation/hooks/applyFieldErrors';
import type { AcademicYear } from '../../../domain/entities/AcademicYear';
import { translateCalendarMessage } from '../../content/calendarContent';
import { describeCalendarError } from '../../content/describeCalendarError';
import { YEAR_FORM_FIELDS, buildYearFormSchema, type YearFormValues } from '../../forms/yearFormSchema';
import { useCreateYear, useUpdateYear } from '../../hooks/useCalendar';

export interface YearFormModel {
  readonly isEdit: boolean;
  readonly register: UseFormRegister<YearFormValues>;
  readonly errors: FieldErrors<YearFormValues>;
  readonly isSubmitting: boolean;
  readonly formError: ErrorView | null;
  readonly onSubmit: () => Promise<void>;
}

/** Logic for YearFormModal: create when `year` is null, otherwise edit its dates. */
export function useYearFormModal(year: AcademicYear | null, onDone: () => void): YearFormModel {
  const isEdit = year !== null;
  const create = useCreateYear();
  const update = useUpdateYear();
  const [formError, setFormError] = useState<ErrorView | null>(null);
  const schema = useMemo(() => buildYearFormSchema(isEdit ? 'edit' : 'create', year), [isEdit, year]);
  const form = useForm<YearFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: year?.name ?? '', startDate: year?.startDate ?? '', endDate: year?.endDate ?? '' },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);
    try {
      if (year) await update.mutateAsync({ year, changes: { startDate: values.startDate, endDate: values.endDate } });
      else await create.mutateAsync(values);
      onDone();
    } catch (error) {
      if (applyFieldErrors(error, form.setError, YEAR_FORM_FIELDS, translateCalendarMessage) === 0) setFormError(describeCalendarError(error));
    }
  });

  return { isEdit, register: form.register, errors: form.formState.errors, isSubmitting: form.formState.isSubmitting, formError, onSubmit };
}
