import { describe, expect, it, vi } from 'vitest';
import { createListInvoicesUseCase } from '@/features/finance/invoices/application/use-cases/listInvoices';
import type { Invoice } from '@/features/finance/invoices/domain/entities/Invoice';
import type { InvoiceRepository } from '@/features/finance/invoices/domain/repositories/InvoiceRepository';
import { balanceOf, isOpen } from '@/features/finance/invoices/domain/value-objects/invoiceRules';
import type { InvoiceDto } from '@/features/finance/invoices/infrastructure/api/invoicesApi';
import { toInvoice } from '@/features/finance/invoices/infrastructure/mappers/invoiceMapper';
import { AppError } from '@/shared/domain/errors/AppError';

const invoice: Invoice = {
  id: 'i1', number: 'INV-1', registrationNumber: 'R1', studentName: 'A B', semesterLabel: 'S1',
  lines: [{ name: 'Tuition', amountMinor: 100000 }], totalMinor: 100000, paidMinor: 40000, status: 'PARTIALLY_PAID',
};

describe('invoice rules', () => {
  it('computes the balance and never goes negative', () => {
    expect(balanceOf(invoice)).toBe(60000);
    expect(balanceOf({ ...invoice, paidMinor: 130000 })).toBe(0);
  });
  it('owes nothing on a cancelled invoice', () => {
    expect(balanceOf({ ...invoice, status: 'CANCELLED', paidMinor: 0 })).toBe(0);
  });
  it('treats only unpaid and partly paid invoices as open', () => {
    expect(isOpen(invoice)).toBe(true);
    expect(isOpen({ ...invoice, status: 'UNPAID' })).toBe(true);
    expect(isOpen({ ...invoice, status: 'PAID' })).toBe(false);
    expect(isOpen({ ...invoice, status: 'CANCELLED' })).toBe(false);
  });
});

describe('listInvoices', () => {
  it('trims search and drops blank filters', async () => {
    const repo: InvoiceRepository = { list: vi.fn(async () => ({ items: [], page: 1, limit: 20, total: 0, totalPages: 1 })) };
    await createListInvoicesUseCase(repo).execute({ page: 1, search: ' R1 ', semesterId: '' });
    expect(repo.list).toHaveBeenCalledWith({ page: 1, search: 'R1' });
  });
});

describe('toInvoice', () => {
  const dto: InvoiceDto = {
    id: 'i1', number: 'INV-1', registrationNumber: 'R1', studentName: 'A B', semesterLabel: 'S1',
    lines: [{ name: 'Tuition', amountMinor: 1 }], totalMinor: 1, paidMinor: 0, status: 'UNPAID',
  };
  it('maps a valid invoice and fails loudly on an unknown status', () => {
    expect(toInvoice(dto).status).toBe('UNPAID');
    expect(() => toInvoice({ ...dto, status: 'WRITTEN_OFF' })).toThrow(AppError);
  });
});
