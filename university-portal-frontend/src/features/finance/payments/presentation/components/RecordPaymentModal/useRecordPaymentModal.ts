import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm, type Path } from 'react-hook-form';
import { isAppError } from '@/shared/domain/errors/AppError';
import { toLocalIsoDate } from '@/shared/domain/value-objects/calendarDate';
import { describeAppError, type ErrorView } from '@/shared/presentation/content/describeAppError';
import { applyFieldErrors } from '@/shared/presentation/hooks/applyFieldErrors';
import { paymentContent, paymentIssueMessage } from '../../content/paymentContent';
import { paymentFormSchema, type PaymentFormValues } from '../../forms/paymentFormSchema';
import { useRecordPayment } from '../../hooks/usePayments';

const FIELDS: Path<PaymentFormValues>[] = ['registrationNumber', 'amount', 'channel', 'reference', 'receivedOn'];

/** Logic for RecordPaymentModal: record a finance-verified payment. */
export function useRecordPaymentModal(onDone: () => void) {
  const record = useRecordPayment();
  const [formError, setFormError] = useState<ErrorView | null>(null);
  const form = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentFormSchema),
    defaultValues: { registrationNumber: '', amount: '', channel: '', reference: '', receivedOn: toLocalIsoDate(new Date()) },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setFormError(null);
    try {
      await record.mutateAsync(values);
      onDone();
    } catch (error) {
      if (isAppError(error) && error.kind === 'conflict') {
        form.setError('reference', { message: paymentContent.validation.duplicateReference });
        return;
      }
      const translate = (message: string): string => paymentIssueMessage('', message);
      if (applyFieldErrors(error, form.setError, FIELDS, translate) === 0) setFormError(describeAppError(error));
    }
  });

  return { form, formError, isSubmitting: form.formState.isSubmitting, onSubmit };
}
