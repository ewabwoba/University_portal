import { httpClient } from '@/shared/infrastructure/http/httpClient';
import {
  createAllocatePaymentUseCase,
  createListAllocatableInvoicesUseCase,
  createListPaymentsUseCase,
  createRecordPaymentUseCase,
} from './application/use-cases/managePayments';
import { createPaymentsApi } from './infrastructure/api/paymentsApi';
import { HttpPaymentRepository } from './infrastructure/repositories/HttpPaymentRepository';

/** Composition root for payments. */
const repository = new HttpPaymentRepository(createPaymentsApi(httpClient));

export const paymentContainer = {
  list: createListPaymentsUseCase(repository),
  record: createRecordPaymentUseCase(repository),
  listAllocatable: createListAllocatableInvoicesUseCase(repository),
  allocate: createAllocatePaymentUseCase(repository),
} as const;
