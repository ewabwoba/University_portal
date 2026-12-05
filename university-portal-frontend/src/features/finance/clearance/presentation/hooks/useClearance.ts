import { useQuery } from '@tanstack/react-query';
import { clearanceContainer } from '../../clearance.container';
import type { ClearanceQuery } from '../../domain/repositories/ClearanceRepository';

/** Runs only once a lookup has been submitted. Not retried: a not-found answer is a real answer. */
export function useClearance(query: ClearanceQuery | null) {
  return useQuery({
    queryKey: ['clearance', query],
    queryFn: () => clearanceContainer.lookup.execute(query as ClearanceQuery),
    enabled: query !== null,
    retry: false,
  });
}
