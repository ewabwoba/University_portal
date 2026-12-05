import { httpClient } from '@/shared/infrastructure/http/httpClient';
import { createListInvoicesUseCase } from './application/use-cases/listInvoices';
import { createInvoicesApi } from './infrastructure/api/invoicesApi';
import { HttpInvoiceRepository } from './infrastructure/repositories/HttpInvoiceRepository';

/** Composition root for invoices. */
const repository = new HttpInvoiceRepository(createInvoicesApi(httpClient));

export const invoiceContainer = { list: createListInvoicesUseCase(repository) } as const;
