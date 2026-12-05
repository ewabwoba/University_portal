import { describe, expect, it, vi } from 'vitest';
import {
  createAllocatePaymentUseCase,
  createRecordPaymentUseCase,
} from '@/features/finance/payments/application/use-cases/managePayments';
import type { AllocatableInvoice, Payment } from '@/features/finance/payments/domain/entities/Payment';
import type { PaymentRepository } from '@/features/finance/payments/domain/repositories/PaymentRepository';
import { canAllocate, unallocatedOf, validateAllocation, validatePayment } from '@/features/finance/payments/domain/value-objects/paymentRules';
import type { PaymentDto } from '@/features/finance/payments/infrastructure/api/paymentsApi';
import { toPayment } from '@/features/finance/payments/infrastructure/mappers/paymentMapper';
import { AppError } from '@/shared/domain/errors/AppError';

const payment: Payment = {
  id: 'p1', reference: 'QWE123', channel: 'MPESA', status: 'CONFIRMED', amountMinor: 5000000, allocatedMinor: 1000000,
  registrationNumber: 'R1', studentName: 'A B', receivedAt: '2026-12-01T08:00:00Z', receiptNumber: 'RCT-1',
};
const invoices: AllocatableInvoice[] = [
  { id: 'i1', number: 'INV-1', semesterLabel: 'S1', balanceMinor: 3000000 },
  { id: 'i2', number: 'INV-2', semesterLabel: 'S2', balanceMinor: 2500000 },
];

const fakeRepo = (): PaymentRepository => ({
  list: vi.fn(async () => ({ items: [payment], page: 1, limit: 20, total: 1, totalPages: 1 })),
  record: vi.fn(async () => payment),
  listAllocatableInvoices: vi.fn(async () => invoices),
  allocate: vi.fn(async () => payment),
});

async function thrown(promise: Promise<unknown>): Promise<AppError> {
  try {
    await promise;
  } catch (error) {
    if (error instanceof AppError) return error;
  }
  throw new Error('expected an AppError');
}

describe('unallocated money (BR-03, BR-05)', () => {
  it('is amount minus allocated for a confirmed payment', () => {
    expect(unallocatedOf(payment)).toBe(4000000);
    expect(canAllocate(payment)).toBe(true);
  });
  it('is zero for anything not confirmed, so initiated payments never credit an account', () => {
    for (const status of ['PENDING', 'FAILED', 'REVERSED'] as const) {
      expect(unallocatedOf({ ...payment, status })).toBe(0);
      expect(canAllocate({ ...payment, status })).toBe(false);
    }
  });
  it('is zero when fully allocated and never negative', () => {
    expect(canAllocate({ ...payment, allocatedMinor: 5000000 })).toBe(false);
    expect(unallocatedOf({ ...payment, allocatedMinor: 9000000 })).toBe(0);
  });
});

describe('validateAllocation (BR-04)', () => {
  const available = 4000000;
  it('accepts amounts within each balance and the available total, ignoring blanks', () => {
    const result = validateAllocation(available, invoices, { i1: '30000', i2: '' });
    expect(result.issues).toEqual({});
    expect(result.allocations).toEqual([{ invoiceId: 'i1', amountMinor: 3000000 }]);
    expect(result.totalIssue).toBeNull();
  });
  it('rejects an amount above the invoice balance', () => {
    expect(validateAllocation(available, invoices, { i2: '25000.01' }).issues).toEqual({ i2: 'exceeds_balance' });
  });
  it('rejects totals above what the payment has available', () => {
    const result = validateAllocation(available, invoices, { i1: '30000', i2: '10000.01' });
    expect(result.totalMinor).toBe(4000001);
    expect(result.totalIssue).toBe('over_unallocated');
  });
  it('allows allocating exactly the available amount', () => {
    expect(validateAllocation(available, invoices, { i1: '30000', i2: '10000' }).totalIssue).toBeNull();
  });
  it('rejects zero, negative and malformed amounts', () => {
    expect(validateAllocation(available, invoices, { i1: '0', i2: 'abc' }).issues).toEqual({ i1: 'invalid', i2: 'invalid' });
  });
  it('asks for at least one amount', () => {
    expect(validateAllocation(available, invoices, {}).totalIssue).toBe('nothing');
  });
});

describe('allocatePayment', () => {
  it('sends minor-unit allocations for a valid split', async () => {
    const repo = fakeRepo();
    await createAllocatePaymentUseCase(repo).execute({ payment, invoices, rawAmounts: { i1: '20000', i2: '5000.50' } });
    expect(repo.allocate).toHaveBeenCalledWith('p1', [
      { invoiceId: 'i1', amountMinor: 2000000 },
      { invoiceId: 'i2', amountMinor: 500050 },
    ]);
  });
  it('refuses a payment with nothing left and does not call the API', async () => {
    const repo = fakeRepo();
    const error = await thrown(createAllocatePaymentUseCase(repo).execute({ payment: { ...payment, status: 'PENDING' }, invoices, rawAmounts: { i1: '1' } }));
    expect(error).toMatchObject({ kind: 'conflict', code: 'PAYMENT_NOT_ALLOCATABLE' });
    expect(repo.allocate).not.toHaveBeenCalled();
  });
  it('reports per-invoice and total errors with stable field names', async () => {
    const repo = fakeRepo();
    const error = await thrown(createAllocatePaymentUseCase(repo).execute({ payment, invoices, rawAmounts: { i1: '99999', i2: '30000' } }));
    expect(error.fieldErrors).toEqual(expect.arrayContaining([
      { field: 'amount.i1', messages: ['exceeds_balance'] },
      { field: 'amount.i2', messages: ['exceeds_balance'] },
    ]));
    expect(repo.allocate).not.toHaveBeenCalled();
  });
});

describe('validatePayment', () => {
  const raw = { registrationNumber: 'R1', amount: '2500.75', channel: 'BANK', reference: 'SLIP-9981', receivedOn: '2026-12-04' };
  it('accepts a complete payment and parses the amount', () => {
    expect(validatePayment(raw, '2026-12-05')).toEqual({ amountMinor: 250075, issues: {} });
  });
  it('requires every field', () => {
    const empty = { registrationNumber: ' ', amount: '', channel: '', reference: '', receivedOn: '' };
    expect(validatePayment(empty, '2026-12-05').issues).toEqual({
      registrationNumber: 'required', amount: 'required', channel: 'required', reference: 'required', receivedOn: 'required',
    });
  });
  it('rejects a future date, an unknown channel, a non-positive amount and a bad reference', () => {
    expect(validatePayment({ ...raw, receivedOn: '2026-12-06' }, '2026-12-05').issues).toEqual({ receivedOn: 'future' });
    expect(validatePayment({ ...raw, receivedOn: '2026-12-05' }, '2026-12-05').issues).toEqual({});
    expect(validatePayment({ ...raw, channel: 'CASH' }, '2026-12-05').issues).toEqual({ channel: 'invalid' });
    expect(validatePayment({ ...raw, amount: '0' }, '2026-12-05').issues).toEqual({ amount: 'invalid' });
    expect(validatePayment({ ...raw, reference: 'ab' }, '2026-12-05').issues).toEqual({ reference: 'invalid' });
    expect(validatePayment({ ...raw, reference: 'x'.repeat(51) }, '2026-12-05').issues).toEqual({ reference: 'too_long' });
  });
});

describe('recordPayment', () => {
  const raw = { registrationNumber: ' R1 ', amount: '1000', channel: 'MPESA', reference: ' QWE123 ', receivedOn: '2026-12-04' };
  const clock = (): Date => new Date(2026, 11, 5, 10, 0, 0);
  it('trims, parses to minor units and sends the receipt date', async () => {
    const repo = fakeRepo();
    await createRecordPaymentUseCase(repo, clock).execute(raw);
    expect(repo.record).toHaveBeenCalledWith({ registrationNumber: 'R1', amountMinor: 100000, channel: 'MPESA', reference: 'QWE123', receivedOn: '2026-12-04' });
  });
  it('uses the injected clock to reject a future date', async () => {
    const repo = fakeRepo();
    const error = await thrown(createRecordPaymentUseCase(repo, clock).execute({ ...raw, receivedOn: '2026-12-06' }));
    expect(error.fieldErrors).toEqual([{ field: 'receivedOn', messages: ['future'] }]);
    expect(repo.record).not.toHaveBeenCalled();
  });
});

describe('toPayment', () => {
  const dto: PaymentDto = {
    id: 'p1', reference: 'R', channel: 'BANK', status: 'CONFIRMED', amountMinor: 1, allocatedMinor: 0,
    registrationNumber: 'R1', studentName: 'A B', receivedAt: '2026-12-01T00:00:00Z',
  };
  it('defaults a missing receipt number to null', () => {
    expect(toPayment(dto).receiptNumber).toBeNull();
  });
  it('fails loudly on an unknown status or channel', () => {
    expect(() => toPayment({ ...dto, status: 'SETTLED' })).toThrow(AppError);
    expect(() => toPayment({ ...dto, channel: 'CARD' })).toThrow(AppError);
  });
});
