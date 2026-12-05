import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo, useState } from 'react';
import { useForm, type FieldErrors, type UseFormRegister } from 'react-hook-form';
import type { ErrorView } from '@/shared/presentation/content/describeAppError';
import { applyFieldErrors } from '@/shared/presentation/hooks/applyFieldErrors';
import type { AcademicYear, Semester } from '../../../domain/entities/AcademicYear';
import { freeSequences } from '../../../domain/value-objects/calendarRules';
import { translateCalendarMessage } from '../../content/calendarContent';
import { describeCalendarError } from '../../content/describeCalendarError';
import { toLocalInput } from '../../forms/localDateTime';
import { SEMESTER_FORM_FIELDS, buildSemesterFormSchema, draftFromValues, type SemesterFormValues } from '../../forms/semesterFormSchema';
import { useAddSemester, useUpdateSemester } from '../../hooks/useCalendar';

export interface SemesterFormModel {
  readonly isEdit: boolean;
  readonly freeNumbers: readonly number[];
  readonly register: UseFormRegister<SemesterFormValues>;
  readonly errors: FieldErrors<SemesterFormValues>;
  readonly isSubmitting: boolean;
  readonly formError: ErrorView | null;
  readonly onSubmit: () => Promise<void>;
}

/** Logic for SemesterFormModal: add to `year` when `semester` is null, otherwise edit it. */
export function useSemesterFormModal(year: AcademicYear, semester: Semester | null, onDone: () => void): SemesterFormModel {
  const isEdit = semester !== null;
  const add = useAddSemester();
  const update = useUpdateSemester();
  const [formError, setFormError] = useState<ErrorView | null>(null);
  const freeNumbers = useMemo(() => freeSequences(year.semesters), [year.semesters]);
  const schema = useMemo(() => buildSemesterFormSchema(year, semester), [year, semester]);
  const form = useForm<SemesterFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      sequence: String(semester?.sequence ?? freeNumbers[0] ?? 1),
      name: semester?.name ?? '',
      startDate: semester?.startDate ?? year.startDate,
      endDate: semester?.endDate ?? '',
      registrationOpensAt: toLocalInput(semester?.registrationOpensAt ?? null),
      registrationClosesAt: toLocalInput(semester?.registrationClosesAt ?? null),
      addDropClosesAt: toLocalInput(semester?.addDropClosesAt ?? null),
    },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);
    const draft = draftFromValues(values);
    try {
      if (semester) {
        const { name, startDate, endDate, registrationOpensAt, registrationClosesAt, addDropClosesAt } = draft;
        await update.mutateAsync({
          year, semester,
          changes: { name, startDate, endDate, registrationOpensAt, registrationClosesAt, ...(addDropClosesAt ? { addDropClosesAt } : {}) },
        });
      } else {
        await add.mutateAsync({ year, draft });
      }
      onDone();
    } catch (error) {
      if (applyFieldErrors(error, form.setError, SEMESTER_FORM_FIELDS, translateCalendarMessage) === 0) setFormError(describeCalendarError(error));
    }
  });

  return { isEdit, freeNumbers, register: form.register, errors: form.formState.errors, isSubmitting: form.formState.isSubmitting, formError, onSubmit };
}
