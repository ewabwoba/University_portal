import type { InvoiceStatus } from '../../domain/entities/Invoice';

export const invoiceContent = {
  title: 'Invoices',
  description: 'Fee invoices generated from fee structures, with what has been paid and what is still owed.',
  filters: { search: 'Search by registration number, name or invoice number', semester: 'Semester', status: 'Status', all: 'All', allSemesters: 'All semesters' },
  columns: { number: 'Invoice', student: 'Student', semester: 'Semester', total: 'Billed', paid: 'Paid', balance: 'Balance', status: 'Status', details: 'Details' },
  view: 'View',
  empty: 'No invoices match these filters.',
  statuses: { UNPAID: 'Unpaid', PARTIALLY_PAID: 'Partly paid', PAID: 'Paid', CANCELLED: 'Cancelled' } satisfies Record<InvoiceStatus, string>,
  detail: {
    title: (number: string): string => `Invoice ${number}`,
    student: 'Student',
    semester: 'Semester',
    item: 'Item',
    amount: 'Amount',
    total: 'Total billed',
    paid: 'Paid so far',
    balance: 'Balance due',
    close: 'Close',
  },
} as const;
