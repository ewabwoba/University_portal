import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { feeStructureContainer } from '../../feeStructures.container';
import type { CreateFeeStructureInput } from '../../application/use-cases/manageFeeStructures';
import type { FeeStructureFilters } from '../../domain/repositories/FeeStructureRepository';

export const feeStructureKeys = {
  all: ['fee-structures'] as const,
  list: (filters: FeeStructureFilters) => ['fee-structures', 'list', filters] as const,
};

export function useFeeStructureList(filters: FeeStructureFilters) {
  return useQuery({
    queryKey: feeStructureKeys.list(filters),
    queryFn: () => feeStructureContainer.list.execute(filters),
    placeholderData: (previous) => previous,
  });
}

export function useCreateFeeStructure() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateFeeStructureInput) => feeStructureContainer.create.execute(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: feeStructureKeys.all }),
  });
}
