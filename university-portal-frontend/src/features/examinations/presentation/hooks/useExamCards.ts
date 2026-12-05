import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { examContainer } from '../../examinations.container';
import type { GenerateCardInput } from '../../application/use-cases/manageExamCards';

export const examKeys = {
  cards: ['exam-cards', 'mine'] as const,
  eligibility: (semesterId: string) => ['exam-cards', 'eligibility', semesterId] as const,
  verify: (reference: string) => ['exam-cards', 'verify', reference] as const,
};

/** Runs only once a semester is chosen. Always refetched: holds and clearance can change between visits. */
export function useMyEligibility(semesterId: string) {
  return useQuery({
    queryKey: examKeys.eligibility(semesterId),
    queryFn: () => examContainer.getMyEligibility.execute(semesterId),
    enabled: semesterId !== '',
    staleTime: 0,
  });
}

export function useMyExamCards() {
  return useQuery({ queryKey: examKeys.cards, queryFn: () => examContainer.listMyCards.execute() });
}

export function useGenerateExamCard() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: GenerateCardInput) => examContainer.generate.execute(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['exam-cards'] }),
  });
}

/** Public lookup. Not retried: "not found" is a real answer. */
export function useVerifyExamCard(reference: string) {
  return useQuery({
    queryKey: examKeys.verify(reference),
    queryFn: () => examContainer.verify.execute(reference),
    retry: false,
  });
}
