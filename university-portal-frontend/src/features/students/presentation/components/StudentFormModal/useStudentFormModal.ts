import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useCampusOptions, type Programme } from '@/features/academic-structure';
import { describeAppError, type ErrorView } from '@/shared/presentation/content/describeAppError';
import { applyFieldErrors } from '@/shared/presentation/hooks/applyFieldErrors';
import { studentContent } from '../../content/studentContent';
import { admissionFormSchema, type AdmissionFormValues } from '../../forms/studentFormSchema';
import { useAdmitStudent } from '../../hooks/useStudents';

const translate = (message: string): string =>
  (studentContent.validation.issue as Readonly<Record<string, string>>)[message] ?? message;

const FIELDS = ['firstName', 'lastName', 'email', 'phone', 'identityNumber', 'programmeId', 'campusId', 'category', 'admissionDate'] as const;

/** Logic for StudentFormModal: admit a student. The programme comes from the shared picker. */
export function useStudentFormModal(onDone: () => void) {
  const admit = useAdmitStudent();
  const campuses = useCampusOptions();
  const [programme, setProgramme] = useState<Programme | null>(null);
  const [formError, setFormError] = useState<ErrorView | null>(null);
  const form = useForm<AdmissionFormValues>({
    resolver: zodResolver(admissionFormSchema),
    defaultValues: { firstName: '', lastName: '', email: '', phone: '', identityNumber: '', programmeId: '', campusId: '', category: '', admissionDate: '' },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);
    try {
      await admit.mutateAsync(values);
      onDone();
    } catch (error) {
      if (applyFieldErrors(error, form.setError, FIELDS, translate) === 0) setFormError(describeAppError(error));
    }
  });

  return {
    form,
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
