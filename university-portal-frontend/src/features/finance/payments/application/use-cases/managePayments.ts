import type { UseCase } from '@/shared/application/types/UseCase';
import { AppError, type FieldError } from '@/shared/domain/errors/AppError';
import type { Paginated } from '@/shared/domain/types/Paginated';
import { toLocalIsoDate } from '@/shared/domain/value-objects/calendarDate';
import { PAYMENT_CHANNELS, type AllocatableInvoice, type Payment, type PaymentChannel } from '../../domain/entities/Payment';
import type { PaymentFilters, PaymentRepository } from '../../domain/repositories/PaymentRepository';
import { canAllocate, unallocatedOf, validateAllocation, validatePayment, type RawPayment } from '../../domain/value-objects/paymentRules';

export const NOT_ALLOCATABLE_CODE = 'PAYMENT_NOT_ALLOCATABLE';

export interface AllocatePaymentInput {
  readonly payment: Payment;
  readonly invoices: readonly AllocatableInvoice[];
  /** Form text keyed by invoice id. */
  readonly rawAmounts: Readonly<Record<string, string>>;
}

export function createListPaymentsUseCase(repo: PaymentRepository): UseCase<PaymentFilters, Paginated<Payment>> {
  return {
    execute: ({ page, limit, search, channel, status }) => {
      const term = search?.trim();
      return repo.list({
        ...(page !== undefined ? { page } : {}),
        ...(limit !== undefined ? { limit } : {}),
        ...(term ? { search: term } : {}),
        ...(channel ? { channel } : {}),
        ...(status ? { status } : {}),
      });
    },
  };
}

/**
 * Validates and records a finance-verified payment. Initiating a payment is not proof of payment (BR-03), so this
 * path is only for payments finance has verified; the unique reference makes a repeat submission a conflict, not a duplicate.
 */
export function createRecordPaymentUseCase(repo: PaymentRepository, clock: () => Date = () => new Date()): UseCase<RawPayment, Payment> {
  return {
    async execute(raw) {
      const { amountMinor, issues } = validatePayment(raw, toLocalIsoDate(clock()));
      const entries = Object.entries(issues);
      if (entries.length > 0 || amountMinor === null) {
        throw new AppError({
          kind: 'validation',
          message: 'Invalid payment.',
          fieldErrors: entries.map(([field, code]) => ({ field, messages: [code] })),
        });
      }
      const channel = PAYMENT_CHANNELS.find((c): c is PaymentChannel => c === raw.channel) ?? 'MANUAL';
      return repo.record({
        registrationNumber: raw.registrationNumber.trim(),
        amountMinor,
        channel,
        reference: raw.reference.trim(),
        receivedOn: raw.receivedOn,
      });
    },
  };
}

export function createListAllocatableInvoicesUseCase(repo: PaymentRepository): UseCase<string, readonly AllocatableInvoice[]> {
  return { execute: (paymentId) => repo.listAllocatableInvoices(paymentId) };
}

/**
 * Applies a confirmed payment to one or more invoices (BR-04). Checks run before any request: the payment must have
 * money left, each amount must fit its invoice balance, and the total must fit the unallocated amount.
 * Field errors use `amount.<invoiceId>` and `total`.
 */
export function createAllocatePaymentUseCase(repo: PaymentRepository): UseCase<AllocatePaymentInput, Payment> {
  return {
    async execute({ payment, invoices, rawAmounts }) {
      if (!canAllocate(payment)) {
        throw new AppError({ kind: 'conflict', message: 'Nothing left to allocate.', code: NOT_ALLOCATABLE_CODE });
      }
      const { allocations, issues, totalIssue } = validateAllocation(unallocatedOf(payment), invoices, rawAmounts);
      const errors: FieldError[] = Object.entries(issues).map(([invoiceId, code]) => ({ field: `amount.${invoiceId}`, messages: [code] }));
      if (totalIssue) errors.push({ field: 'total', messages: [totalIssue] });
      if (errors.length > 0) throw new AppError({ kind: 'validation', message: 'Invalid allocation.', fieldErrors: errors });
      return repo.allocate(payment.id, allocations);
    },
  };
}
