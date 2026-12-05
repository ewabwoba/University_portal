import type { Paginated } from '@/shared/domain/types/Paginated';
import type { Invoice } from '../../domain/entities/Invoice';
import type { InvoiceFilters, InvoiceRepository } from '../../domain/repositories/InvoiceRepository';
import type { InvoicesApi } from '../api/invoicesApi';
import { toInvoice } from '../mappers/invoiceMapper';

export class HttpInvoiceRepository implements InvoiceRepository {
  constructor(private readonly api: InvoicesApi) {}

  async list(filters: InvoiceFilters): Promise<Paginated<Invoice>> {
    const page = await this.api.list(filters);
    return { ...page, items: page.items.map(toInvoice) };
  }
}
