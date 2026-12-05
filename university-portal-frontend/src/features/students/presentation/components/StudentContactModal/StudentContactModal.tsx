import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/shared/presentation/components/Button';
import { ErrorBanner } from '@/shared/presentation/components/ErrorBanner';
import { Input } from '@/shared/presentation/components/Input';
import { Modal } from '@/shared/presentation/components/Modal';
import { commonContent } from '@/shared/presentation/content/commonContent';
import { describeAppError, type ErrorView } from '@/shared/presentation/content/describeAppError';
import { applyFieldErrors } from '@/shared/presentation/hooks/applyFieldErrors';
import type { Student } from '../../../domain/entities/Student';
import { studentContent as t } from '../../content/studentContent';
import { contactFormSchema, type ContactFormValues } from '../../forms/studentFormSchema';
import { useUpdateStudentContact } from '../../hooks/useStudents';
import styles from './StudentContactModal.module.css';

export interface StudentContactModalProps {
  readonly student: Student;
  readonly onClose: () => void;
}

const translate = (message: string): string =>
  (t.validation.issue as Readonly<Record<string, string>>)[message] ?? message;

/** Edit a student's email and phone. Small enough to keep its form logic beside the view. */
export function StudentContactModal({ student, onClose }: StudentContactModalProps) {
  const update = useUpdateStudentContact();
  const [formError, setFormError] = useState<ErrorView | null>(null);
  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: { email: student.email, phone: student.phone ?? '' },
  });
  const { register, formState: { errors, isSubmitting } } = form;

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);
    try {
      await update.mutateAsync({ student, ...values });
      onClose();
    } catch (error) {
      if (applyFieldErrors(error, form.setError, ['email', 'phone'], translate) === 0) setFormError(describeAppError(error));
    }
  });

  return (
    <Modal title={t.contactModal.title(`${student.firstName} ${student.lastName}`)} onClose={onClose}>
      <form className={styles['form']} onSubmit={onSubmit} noValidate>
        {formError ? <ErrorBanner message={formError.message} reference={formError.reference} /> : null}
        <Input label={t.form.email} type="email" autoComplete="off" error={errors.email?.message} {...register('email')} />
        <Input label={t.form.phone} type="tel" error={errors.phone?.message} {...register('phone')} />
        <div className={styles['actions']}>
          <Button type="button" variant="ghost" onClick={onClose}>{commonContent.actions.cancel}</Button>
          <Button type="submit" variant="accent" loading={isSubmitting}>{isSubmitting ? commonContent.actions.saving : commonContent.actions.save}</Button>
        </div>
      </form>
    </Modal>
  );
}
