import type { MinorUnits } from '@/shared/domain/value-objects/money';
import type { Invoice } from '../entities/Invoice';

/** Amount still owed; never negative (an overpayment shows as an unallocated credit on the payment, BR-05). */
export const balanceOf = (invoice: Invoice): MinorUnits =>
  invoice.status === 'CANCELLED' ? 0 : Math.max(invoice.totalMinor - invoice.paidMinor, 0);

/** An invoice that can still receive payment allocations. */
export const isOpen = (invoice: Invoice): boolean => invoice.status === 'UNPAID' || invoice.status === 'PARTIALLY_PAID';
