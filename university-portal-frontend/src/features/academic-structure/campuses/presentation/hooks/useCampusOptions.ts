import { useQuery } from '@tanstack/react-query';
import { campusContainer } from '../../campuses.container';

/** Backend PAGINATION_MAX_LIMIT. Campuses are few; revisit with a searchable picker if this is ever exceeded. */
const LOOKUP_LIMIT = 100;

/** All campuses, for dropdowns and for showing a campus name next to a campusId. Shares the 'campuses' cache prefix, so edits refresh it. */
export function useCampusOptions() {
  return useQuery({
    queryKey: ['campuses', 'options'] as const,
    queryFn: async () => (await campusContainer.list.execute({ limit: LOOKUP_LIMIT })).items,
  });
}
