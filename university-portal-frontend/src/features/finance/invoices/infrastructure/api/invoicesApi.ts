import type { HttpClient } from '@/shared/application/ports/HttpClient';
import type { Paginated } from '@/shared/domain/types/Paginated';
import type { InvoiceFilters } from '../../domain/repositories/InvoiceRepository';

/** Wire format. Amounts are integer minor units. ASSUMED contract, see docs/API_CONTRACT_ASSUMPTIONS.md. */
export interface InvoiceDto {
  readonly id: string;
  readonly number: string;
  readonly registrationNumber: string;
  readonly studentName: string;
  readonly semesterLabel: string;
  readonly lines: readonly { readonly name: string; readonly amountMinor: number }[];
  readonly totalMinor: number;
  readonly paidMinor: number;
  readonly status: string;
}

export interface InvoicesApi {
  list(filters: InvoiceFilters): Promise<Paginated<InvoiceDto>>;
}

export function createInvoicesApi(http: HttpClient): InvoicesApi {
  return { list: (filters) => http.get<Paginated<InvoiceDto>>('/invoices', { query: { ...filters } }) };
}
