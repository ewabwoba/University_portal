import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import type { UpdateUnitInput } from '../../application/use-cases/updateUnit';
import type { Unit } from '../../domain/entities/Unit';
import type { NewUnit, UnitFilters } from '../../domain/repositories/UnitRepository';
import { unitContainer } from '../../units.container';

export const unitKeys = {
  all: ['units'] as const,
  list: (filters: UnitFilters) => ['units', 'list', filters] as const,
};

export function useUnitList(filters: UnitFilters) {
  return useQuery({
    queryKey: unitKeys.list(filters),
    queryFn: () => unitContainer.list.execute(filters),
    placeholderData: (previous) => previous,
  });
}

export function useCreateUnit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: NewUnit) => unitContainer.create.execute(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: unitKeys.all }),
  });
}

export function useUpdateUnit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateUnitInput) => unitContainer.update.execute(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: unitKeys.all }),
  });
}

const LOOKUP_LIMIT = 20;
const NAME_CACHE_MS = 5 * 60_000;

/** Small server-searched slice of units for pickers. Pass isActive:true to hide inactive ones. */
export function useUnitLookup(filters: Omit<UnitFilters, 'page' | 'limit'>) {
  return useQuery({
    queryKey: ['units', 'lookup', filters] as const,
    queryFn: async () => (await unitContainer.list.execute({ ...filters, limit: LOOKUP_LIMIT })).items,
    placeholderData: (previous) => previous,
  });
}

const toUnitMap = (results: readonly { data: Unit | undefined }[]): ReadonlyMap<string, Unit> =>
  new Map(results.flatMap((r) => (r.data ? [[r.data.id, r.data] as const] : [])));

/** Resolves unit names for the ids on the current page (one cached GET per distinct id). */
export function useUnitNames(ids: readonly string[]): ReadonlyMap<string, Unit> {
  return useQueries({
    queries: [...new Set(ids)].map((id) => ({
      queryKey: ['units', 'byId', id] as const,
      queryFn: () => unitContainer.get.execute(id),
      staleTime: NAME_CACHE_MS,
    })),
    combine: toUnitMap,
  });
}
