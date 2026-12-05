import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { policyContainer } from '../../policies.container';
import type { ApprovePolicyInput, RejectPolicyInput } from '../../application/use-cases/decidePolicy';
import type { DraftPolicyInput } from '../../application/use-cases/draftPolicy';
import type { PolicyFilters } from '../../domain/repositories/PolicyRepository';

export const policyKeys = {
  all: ['policies'] as const,
  list: (filters: PolicyFilters) => ['policies', 'list', filters] as const,
};

/** Cached, paginated policy list. Keeps the previous page visible while the next loads. */
export function usePolicyList(filters: PolicyFilters) {
  return useQuery({
    queryKey: policyKeys.list(filters),
    queryFn: () => policyContainer.list.execute(filters),
    placeholderData: (previous) => previous,
  });
}

export function useDraftPolicy() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: DraftPolicyInput) => policyContainer.draft.execute(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: policyKeys.all }),
  });
}

export function useApprovePolicy() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ApprovePolicyInput) => policyContainer.approve.execute(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: policyKeys.all }),
  });
}

export function useRejectPolicy() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: RejectPolicyInput) => policyContainer.reject.execute(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: policyKeys.all }),
  });
}
