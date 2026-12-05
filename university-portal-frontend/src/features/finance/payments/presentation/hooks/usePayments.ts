import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { paymentContainer } from '../../payments.container';
import type { AllocatePaymentInput } from '../../application/use-cases/managePayments';
import type { PaymentFilters } from '../../domain/repositories/PaymentRepository';
import type { RawPayment } from '../../domain/value-objects/paymentRules';

export const paymentKeys = {
  all: ['payments'] as const,
  list: (filters: PaymentFilters) => ['payments', 'list', filters] as const,
  allocatable: (paymentId: string) => ['payments', 'allocatable', paymentId] as const,
};

export function usePaymentList(filters: PaymentFilters) {
  return useQuery({
    queryKey: paymentKeys.list(filters),
    queryFn: () => paymentContainer.list.execute(filters),
    placeholderData: (previous) => previous,
  });
}

/** Open invoices a payment could be applied to. Always refetched so balances are current. */
export function useAllocatableInvoices(paymentId: string) {
  return useQuery({
    queryKey: paymentKeys.allocatable(paymentId),
    queryFn: () => paymentContainer.listAllocatable.execute(paymentId),
    staleTime: 0,
  });
}

export function useRecordPayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: RawPayment) => paymentContainer.record.execute(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: paymentKeys.all }),
  });
}

/** Allocation changes invoice balances too, so invoices are refreshed with payments. */
export function useAllocatePayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: AllocatePaymentInput) => paymentContainer.allocate.execute(input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: paymentKeys.all }),
        queryClient.invalidateQueries({ queryKey: ['invoices'] }),
      ]);
    },
  });
}
