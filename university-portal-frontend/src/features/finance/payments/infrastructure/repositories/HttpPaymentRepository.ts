import type { Paginated } from '@/shared/domain/types/Paginated';
import type { AllocatableInvoice, Allocation, Payment } from '../../domain/entities/Payment';
import type { NewPayment, PaymentFilters, PaymentRepository } from '../../domain/repositories/PaymentRepository';
import type { PaymentsApi } from '../api/paymentsApi';
import { toAllocatableInvoice, toPayment } from '../mappers/paymentMapper';

export class HttpPaymentRepository implements PaymentRepository {
  constructor(private readonly api: PaymentsApi) {}

  async list(filters: PaymentFilters): Promise<Paginated<Payment>> {
    const page = await this.api.list(filters);
    return { ...page, items: page.items.map(toPayment) };
  }
  async record(input: NewPayment): Promise<Payment> {
    return toPayment(await this.api.record(input));
  }
  async listAllocatableInvoices(paymentId: string): Promise<readonly AllocatableInvoice[]> {
    return (await this.api.listAllocatableInvoices(paymentId)).map(toAllocatableInvoice);
  }
  async allocate(paymentId: string, allocations: readonly Allocation[]): Promise<Payment> {
    return toPayment(await this.api.allocate(paymentId, allocations));
  }
}
