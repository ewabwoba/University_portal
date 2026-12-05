import { AppError } from '@/shared/domain/errors/AppError';
import { INVOICE_STATUSES, type Invoice, type InvoiceStatus } from '../../domain/entities/Invoice';
import type { InvoiceDto } from '../api/invoicesApi';

const isStatus = (value: string): value is InvoiceStatus => (INVOICE_STATUSES as readonly string[]).includes(value);

/** Fails loudly on an unknown status: guessing could misreport what a student owes. */
export function toInvoice(dto: InvoiceDto): Invoice {
  if (!isStatus(dto.status)) throw new AppError({ kind: 'unknown', message: `Unrecognised invoice status: ${dto.status}` });
  return {
    id: dto.id,
    number: dto.number,
    registrationNumber: dto.registrationNumber,
    studentName: dto.studentName,
    semesterLabel: dto.semesterLabel,
    lines: dto.lines.map((line) => ({ name: line.name, amountMinor: line.amountMinor })),
    totalMinor: dto.totalMinor,
    paidMinor: dto.paidMinor,
    status: dto.status,
  };
}
