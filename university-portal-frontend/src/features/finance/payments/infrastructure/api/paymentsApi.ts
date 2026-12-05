import type { HttpClient } from '@/shared/application/ports/HttpClient';
import type { Paginated } from '@/shared/domain/types/Paginated';
import type { Allocation } from '../../domain/entities/Payment';
import type { NewPayment, PaymentFilters } from '../../domain/repositories/PaymentRepository';

/** Wire formats. Amounts are integer minor units. ASSUMED contract, see docs/API_CONTRACT_ASSUMPTIONS.md. */
export interface PaymentDto {
  readonly id: string;
  readonly reference: string;
  readonly channel: string;
  readonly status: string;
  readonly amountMinor: number;
  readonly allocatedMinor: number;
  readonly registrationNumber: string;
  readonly studentName: string;
  readonly receivedAt: string;
  readonly receiptNumber?: string | null;
}

export interface AllocatableInvoiceDto {
  readonly id: string;
  readonly number: string;
  readonly semesterLabel: string;
  readonly balanceMinor: number;
}

export interface PaymentsApi {
  list(filters: PaymentFilters): Promise<Paginated<PaymentDto>>;
  record(input: NewPayment): Promise<PaymentDto>;
  listAllocatableInvoices(paymentId: string): Promise<readonly AllocatableInvoiceDto[]>;
  allocate(paymentId: string, allocations: readonly Allocation[]): Promise<PaymentDto>;
}

export function createPaymentsApi(http: HttpClient): PaymentsApi {
  const path = (id: string, suffix: string): string => `/payments/${encodeURIComponent(id)}${suffix}`;
  return {
    list: (filters) => http.get<Paginated<PaymentDto>>('/payments', { query: { ...filters } }),
    record: (input) => http.post<PaymentDto>('/payments', input, { idempotent: true }),
    listAllocatableInvoices: (id) => http.get<readonly AllocatableInvoiceDto[]>(path(id, '/allocatable-invoices')),
    allocate: (id, allocations) => http.post<PaymentDto>(path(id, '/allocations'), { allocations }, { idempotent: true }),
  };
}
