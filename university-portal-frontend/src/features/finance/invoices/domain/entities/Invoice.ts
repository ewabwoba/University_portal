import type { MinorUnits } from '@/shared/domain/value-objects/money';

export const INVOICE_STATUSES = ['UNPAID', 'PARTIALLY_PAID', 'PAID', 'CANCELLED'] as const;
export type InvoiceStatus = (typeof INVOICE_STATUSES)[number];

export interface InvoiceLine {
  readonly name: string;
  readonly amountMinor: MinorUnits;
}

/** A student's fee invoice for one semester, generated from a fee structure (backend GET /invoices). ASSUMED contract. */
export interface Invoice {
  readonly id: string;
  readonly number: string;
  readonly registrationNumber: string;
  readonly studentName: string;
  readonly semesterLabel: string;
  readonly lines: readonly InvoiceLine[];
  readonly totalMinor: MinorUnits;
  /** Sum of payment allocations applied to this invoice. */
  readonly paidMinor: MinorUnits;
  readonly status: InvoiceStatus;
}
