import type { MinorUnits } from '@/shared/domain/value-objects/money';

export const PAYMENT_CHANNELS = ['MPESA', 'BANK', 'MANUAL'] as const;
export type PaymentChannel = (typeof PAYMENT_CHANNELS)[number];

/** PENDING means initiated but not yet verified: it never credits the account (BR-03). */
export const PAYMENT_STATUSES = ['PENDING', 'CONFIRMED', 'FAILED', 'REVERSED'] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

/** A payment received from a student (backend GET /payments). ASSUMED contract. */
export interface Payment {
  readonly id: string;
  /** Provider or bank reference; unique, so a retried callback cannot create a second payment. */
  readonly reference: string;
  readonly channel: PaymentChannel;
  readonly status: PaymentStatus;
  readonly amountMinor: MinorUnits;
  /** Sum already applied to invoices. */
  readonly allocatedMinor: MinorUnits;
  readonly registrationNumber: string;
  readonly studentName: string;
  /** ISO timestamp. */
  readonly receivedAt: string;
  readonly receiptNumber: string | null;
}

/** An invoice that can still take part of a payment. */
export interface AllocatableInvoice {
  readonly id: string;
  readonly number: string;
  readonly semesterLabel: string;
  readonly balanceMinor: MinorUnits;
}

export interface Allocation {
  readonly invoiceId: string;
  readonly amountMinor: MinorUnits;
}
