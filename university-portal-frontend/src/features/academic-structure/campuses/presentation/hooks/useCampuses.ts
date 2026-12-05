import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { campusContainer } from '../../campuses.container';
import type { UpdateCampusInput } from '../../application/use-cases/updateCampus';
import type { CampusFilters, NewCampus } from '../../domain/repositories/CampusRepository';

export const campusKeys = {
  all: ['campuses'] as const,
  list: (filters: CampusFilters) => ['campuses', 'list', filters] as const,
};

/** Cached, paginated campus list. Keeps the previous page visible while the next loads. */
export function useCampusList(filters: CampusFilters) {
  return useQuery({
    queryKey: campusKeys.list(filters),
    queryFn: () => campusContainer.list.execute(filters),
    placeholderData: (previous) => previous,
  });
}

export function useCreateCampus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: NewCampus) => campusContainer.create.execute(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: campusKeys.all }),
  });
}

export function useUpdateCampus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateCampusInput) => campusContainer.update.execute(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: campusKeys.all }),
  });
}
