import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { UpdateOfferingInput } from '../../application/use-cases/updateOffering';
import type { NewOffering, OfferingFilters } from '../../domain/repositories/OfferingRepository';
import { offeringContainer } from '../../offerings.container';

export const offeringKeys = {
  all: ['offerings'] as const,
  list: (filters: OfferingFilters) => ['offerings', 'list', filters] as const,
};

export function useOfferingList(filters: OfferingFilters) {
  return useQuery({
    queryKey: offeringKeys.list(filters),
    queryFn: () => offeringContainer.list.execute(filters),
    placeholderData: (previous) => previous,
  });
}

export function useCreateOffering() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: NewOffering) => offeringContainer.create.execute(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: offeringKeys.all }),
  });
}

export function useUpdateOffering() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateOfferingInput) => offeringContainer.update.execute(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: offeringKeys.all }),
  });
}
