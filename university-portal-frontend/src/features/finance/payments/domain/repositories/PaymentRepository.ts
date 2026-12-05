import type { Paginated } from '@/shared/domain/types/Paginated';
import type { MinorUnits } from '@/shared/domain/value-objects/money';
import type { AllocatableInvoice, Allocation, Payment, PaymentChannel, PaymentStatus } from '../entities/Payment';

export interface PaymentFilters {
  readonly page?: number;
  readonly limit?: number;
  /** Matches reference, registration number or student name. */
  readonly search?: string;
  readonly channel?: PaymentChannel;
  readonly status?: PaymentStatus;
}

export interface NewPayment {
  readonly registrationNumber: string;
  readonly amountMinor: MinorUnits;
  readonly channel: PaymentChannel;
  readonly reference: string;
  /** Calendar date the money was received, YYYY-MM-DD. */
  readonly receivedOn: string;
}

/** Port for payments. Implemented in infrastructure/repositories. */
export interface PaymentRepository {
  list(filters: PaymentFilters): Promise<Paginated<Payment>>;
  /** Records a finance-verified payment; the backend credits the account and issues the receipt. */
  record(input: NewPayment): Promise<Payment>;
  listAllocatableInvoices(paymentId: string): Promise<readonly AllocatableInvoice[]>;
  allocate(paymentId: string, allocations: readonly Allocation[]): Promise<Payment>;
}
