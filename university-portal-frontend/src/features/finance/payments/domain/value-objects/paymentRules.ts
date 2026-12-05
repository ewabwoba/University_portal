import { isCalendarDate } from '@/shared/domain/value-objects/calendarDate';
import { parseMoney, type MinorUnits } from '@/shared/domain/value-objects/money';
import { PAYMENT_CHANNELS, type AllocatableInvoice, type Allocation, type Payment } from '../entities/Payment';

export const REFERENCE_MIN_LENGTH = 3;
export const REFERENCE_MAX_LENGTH = 50;

/** Money available to allocate. Only a CONFIRMED payment credits the account (BR-03); anything else has none. */
export const unallocatedOf = (payment: Payment): MinorUnits =>
  payment.status === 'CONFIRMED' ? Math.max(payment.amountMinor - payment.allocatedMinor, 0) : 0;

export const canAllocate = (payment: Payment): boolean => unallocatedOf(payment) > 0;

// ---- recording a payment -------------------------------------------------

export type PaymentIssueCode = 'required' | 'invalid' | 'future' | 'too_long';

export interface RawPayment {
  readonly registrationNumber: string;
  readonly amount: string;
  readonly channel: string;
  readonly reference: string;
  readonly receivedOn: string;
}

export interface PaymentValidation {
  /** Parsed amount; null when invalid. */
  readonly amountMinor: MinorUnits | null;
  readonly issues: Readonly<Record<string, PaymentIssueCode>>;
}

/** Validates a manually recorded payment. `today` is the viewer's local date (YYYY-MM-DD), passed in so the rule stays pure. */
export function validatePayment(raw: RawPayment, today: string): PaymentValidation {
  const issues: Record<string, PaymentIssueCode> = {};
  if (raw.registrationNumber.trim() === '') issues['registrationNumber'] = 'required';

  const amountText = raw.amount.trim();
  const amountMinor = amountText === '' ? null : parseMoney(amountText);
  if (amountText === '') issues['amount'] = 'required';
  else if (amountMinor === null || amountMinor <= 0) issues['amount'] = 'invalid';

  if (raw.channel === '') issues['channel'] = 'required';
  else if (!(PAYMENT_CHANNELS as readonly string[]).includes(raw.channel)) issues['channel'] = 'invalid';

  const reference = raw.reference.trim();
  if (reference === '') issues['reference'] = 'required';
  else if (reference.length < REFERENCE_MIN_LENGTH) issues['reference'] = 'invalid';
  else if (reference.length > REFERENCE_MAX_LENGTH) issues['reference'] = 'too_long';

  if (raw.receivedOn === '') issues['receivedOn'] = 'required';
  else if (!isCalendarDate(raw.receivedOn)) issues['receivedOn'] = 'invalid';
  else if (raw.receivedOn > today) issues['receivedOn'] = 'future';

  return { amountMinor: issues['amount'] ? null : amountMinor, issues };
}

// ---- allocating a payment (BR-04) ----------------------------------------

export type AllocationIssueCode = 'invalid' | 'exceeds_balance';
export type AllocationTotalIssue = 'nothing' | 'over_unallocated';

export interface AllocationValidation {
  readonly allocations: readonly Allocation[];
  /** Per invoice id. */
  readonly issues: Readonly<Record<string, AllocationIssueCode>>;
  readonly totalMinor: MinorUnits;
  readonly totalIssue: AllocationTotalIssue | null;
}

/**
 * BR-04: total allocations cannot exceed what the payment has available, and no invoice can receive more than
 * its balance. A blank amount means "do not allocate to this invoice". Amounts are parsed to minor units.
 */
export function validateAllocation(
  unallocatedMinor: MinorUnits,
  invoices: readonly AllocatableInvoice[],
  rawAmounts: Readonly<Record<string, string>>,
): AllocationValidation {
  const issues: Record<string, AllocationIssueCode> = {};
  const allocations: Allocation[] = [];
  for (const invoice of invoices) {
    const text = (rawAmounts[invoice.id] ?? '').trim();
    if (text === '') continue;
    const amountMinor = parseMoney(text);
    if (amountMinor === null || amountMinor <= 0) issues[invoice.id] = 'invalid';
    else if (amountMinor > invoice.balanceMinor) issues[invoice.id] = 'exceeds_balance';
    else allocations.push({ invoiceId: invoice.id, amountMinor });
  }
  const totalMinor = allocations.reduce((sum, a) => sum + a.amountMinor, 0);
  const totalIssue: AllocationTotalIssue | null =
    totalMinor > unallocatedMinor ? 'over_unallocated' : allocations.length === 0 && Object.keys(issues).length === 0 ? 'nothing' : null;
  return { allocations, issues, totalMinor, totalIssue };
}
