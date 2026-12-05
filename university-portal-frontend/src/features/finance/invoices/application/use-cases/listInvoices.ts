import type { UseCase } from '@/shared/application/types/UseCase';
import type { Paginated } from '@/shared/domain/types/Paginated';
import type { Invoice } from '../../domain/entities/Invoice';
import type { InvoiceFilters, InvoiceRepository } from '../../domain/repositories/InvoiceRepository';

/** Lists invoices; trims the search term and drops unset filters. */
export function createListInvoicesUseCase(repo: InvoiceRepository): UseCase<InvoiceFilters, Paginated<Invoice>> {
  return {
    execute: ({ page, limit, search, semesterId, status }) => {
      const term = search?.trim();
      return repo.list({
        ...(page !== undefined ? { page } : {}),
        ...(limit !== undefined ? { limit } : {}),
        ...(term ? { search: term } : {}),
        ...(semesterId ? { semesterId } : {}),
        ...(status ? { status } : {}),
      });
    },
  };
}
