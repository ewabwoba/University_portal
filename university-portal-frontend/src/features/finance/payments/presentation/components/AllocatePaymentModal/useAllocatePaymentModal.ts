import { useState } from 'react';
import { isAppError } from '@/shared/domain/errors/AppError';
import { toDecimalString } from '@/shared/domain/value-objects/money';
import { describeAppError, type ErrorView } from '@/shared/presentation/content/describeAppError';
import { NOT_ALLOCATABLE_CODE } from '../../../application/use-cases/managePayments';
import type { AllocatableInvoice, Payment } from '../../../domain/entities/Payment';
import { unallocatedOf, validateAllocation } from '../../../domain/value-objects/paymentRules';
import { paymentContent } from '../../content/paymentContent';
import { useAllocatableInvoices, useAllocatePayment } from '../../hooks/usePayments';

/** Logic for AllocatePaymentModal: split a confirmed payment across open invoices (BR-04). */
export function useAllocatePaymentModal(payment: Payment, onDone: () => void) {
  const invoicesQuery = useAllocatableInvoices(payment.id);
  const allocate = useAllocatePayment();
  const [amounts, setAmounts] = useState<Readonly<Record<string, string>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState<ErrorView | null>(null);

  const invoices: readonly AllocatableInvoice[] = invoicesQuery.data ?? [];
  const unallocated = unallocatedOf(payment);
  const check = validateAllocation(unallocated, invoices, amounts);

  const submit = async (): Promise<void> => {
    setSubmitted(true);
    setFormError(null);
    if (check.totalIssue || Object.keys(check.issues).length > 0) return;
    try {
      await allocate.mutateAsync({ payment, invoices, rawAmounts: amounts });
      onDone();
    } catch (error) {
      if (isAppError(error) && error.code === NOT_ALLOCATABLE_CODE) setFormError({ message: paymentContent.validation.notAllocatable });
      else setFormError(describeAppError(error));
    }
  };

  return {
    invoices,
    isLoading: invoicesQuery.isPending,
    loadError: invoicesQuery.error ? describeAppError(invoicesQuery.error) : null,
    amounts,
    unallocatedMinor: unallocated,
    allocatingMinor: check.totalMinor,
    remainingMinor: unallocated - check.totalMinor,
    /** Per-invoice message, shown while the user types or after submitting. */
    issueFor: (invoiceId: string): string | undefined => {
      const code = check.issues[invoiceId];
      return code ? paymentContent.validation.allocation[code] : undefined;
    },
    totalIssue: check.totalIssue && (submitted || check.totalIssue === 'over_unallocated') ? paymentContent.validation.allocationTotal[check.totalIssue] : undefined,
    formError,
    isWorking: allocate.isPending,
    setAmount: (invoiceId: string, value: string): void => setAmounts((current) => ({ ...current, [invoiceId]: value })),
    /** Largest amount that fits both the invoice balance and what is left of the payment. */
    fillMax: (invoice: AllocatableInvoice): void => {
      const current = validateAllocation(unallocated, invoices, { ...amounts, [invoice.id]: '' });
      const room = Math.max(unallocated - current.totalMinor, 0);
      setAmounts((existing) => ({ ...existing, [invoice.id]: toDecimalString(Math.min(invoice.balanceMinor, room)) }));
    },
    submit,
  };
}
