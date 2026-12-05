import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Faculty } from '../../domain/entities/Faculty';
import type { UpdateFacultyInput } from '../../application/use-cases/updateFaculty';
import type { FacultyFilters, NewFaculty } from '../../domain/repositories/FacultyRepository';
import { facultyContainer } from '../../faculties.container';

export const facultyKeys = {
  all: ['faculties'] as const,
  list: (filters: FacultyFilters) => ['faculties', 'list', filters] as const,
};

export function useFacultyList(filters: FacultyFilters) {
  return useQuery({
    queryKey: facultyKeys.list(filters),
    queryFn: () => facultyContainer.list.execute(filters),
    placeholderData: (previous) => previous,
  });
}

export function useCreateFaculty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: NewFaculty) => facultyContainer.create.execute(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: facultyKeys.all }),
  });
}

export function useUpdateFaculty() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateFacultyInput) => facultyContainer.update.execute(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: facultyKeys.all }),
  });
}

const LOOKUP_LIMIT = 20;
const NAME_CACHE_MS = 5 * 60_000;

/** Small server-searched slice of faculties for pickers. Pass isActive:true to hide inactive ones. */
export function useFacultyLookup(filters: Omit<FacultyFilters, 'page' | 'limit'>) {
  return useQuery({
    queryKey: ['faculties', 'lookup', filters] as const,
    queryFn: async () => (await facultyContainer.list.execute({ ...filters, limit: LOOKUP_LIMIT })).items,
    placeholderData: (previous) => previous,
  });
}

const toFacultyMap = (results: readonly { data: Faculty | undefined }[]): ReadonlyMap<string, Faculty> =>
  new Map(results.flatMap((r) => (r.data ? [[r.data.id, r.data] as const] : [])));

/** Resolves faculty names for the ids on the current page (one cached GET per distinct id). */
export function useFacultyNames(ids: readonly string[]): ReadonlyMap<string, Faculty> {
  return useQueries({
    queries: [...new Set(ids)].map((id) => ({
      queryKey: ['faculties', 'byId', id] as const,
      queryFn: () => facultyContainer.get.execute(id),
      staleTime: NAME_CACHE_MS,
    })),
    combine: toFacultyMap,
  });
}
