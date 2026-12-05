import { AppError } from '@/shared/domain/errors/AppError';
import {
  PAYMENT_CHANNELS,
  PAYMENT_STATUSES,
  type AllocatableInvoice,
  type Payment,
  type PaymentChannel,
  type PaymentStatus,
} from '../../domain/entities/Payment';
import type { AllocatableInvoiceDto, PaymentDto } from '../api/paymentsApi';

const isChannel = (value: string): value is PaymentChannel => (PAYMENT_CHANNELS as readonly string[]).includes(value);
const isStatus = (value: string): value is PaymentStatus => (PAYMENT_STATUSES as readonly string[]).includes(value);

/** Fails loudly on an unknown status or channel: guessing could show unverified money as credited. */
export function toPayment(dto: PaymentDto): Payment {
  if (!isStatus(dto.status)) throw new AppError({ kind: 'unknown', message: `Unrecognised payment status: ${dto.status}` });
  if (!isChannel(dto.channel)) throw new AppError({ kind: 'unknown', message: `Unrecognised payment channel: ${dto.channel}` });
  return {
    id: dto.id,
    reference: dto.reference,
    channel: dto.channel,
    status: dto.status,
    amountMinor: dto.amountMinor,
    allocatedMinor: dto.allocatedMinor,
    registrationNumber: dto.registrationNumber,
    studentName: dto.studentName,
    receivedAt: dto.receivedAt,
    receiptNumber: dto.receiptNumber ?? null,
  };
}

export const toAllocatableInvoice = (dto: AllocatableInvoiceDto): AllocatableInvoice => ({
  id: dto.id,
  number: dto.number,
  semesterLabel: dto.semesterLabel,
  balanceMinor: dto.balanceMinor,
});
