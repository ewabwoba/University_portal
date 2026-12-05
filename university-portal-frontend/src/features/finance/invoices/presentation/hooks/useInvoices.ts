import { useQuery } from '@tanstack/react-query';
import { invoiceContainer } from '../../invoices.container';
import type { InvoiceFilters } from '../../domain/repositories/InvoiceRepository';

export const invoiceKeys = { list: (filters: InvoiceFilters) => ['invoices', 'list', filters] as const };

/** Cached, paginated invoices. Keeps the previous page visible while the next loads. */
export function useInvoiceList(filters: InvoiceFilters) {
  return useQuery({
    queryKey: invoiceKeys.list(filters),
    queryFn: () => invoiceContainer.list.execute(filters),
    placeholderData: (previous) => previous,
  });
}
