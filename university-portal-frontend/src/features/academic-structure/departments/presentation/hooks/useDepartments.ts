import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import type { Department } from '../../domain/entities/Department';
import type { UpdateDepartmentInput } from '../../application/use-cases/updateDepartment';
import type { DepartmentFilters, NewDepartment } from '../../domain/repositories/DepartmentRepository';
import { departmentContainer } from '../../departments.container';

export const departmentKeys = {
  all: ['departments'] as const,
  list: (filters: DepartmentFilters) => ['departments', 'list', filters] as const,
};

export function useDepartmentList(filters: DepartmentFilters) {
  return useQuery({
    queryKey: departmentKeys.list(filters),
    queryFn: () => departmentContainer.list.execute(filters),
    placeholderData: (previous) => previous,
  });
}

export function useCreateDepartment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: NewDepartment) => departmentContainer.create.execute(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: departmentKeys.all }),
  });
}

export function useUpdateDepartment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateDepartmentInput) => departmentContainer.update.execute(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: departmentKeys.all }),
  });
}

const LOOKUP_LIMIT = 20;
const NAME_CACHE_MS = 5 * 60_000;

/** Small server-searched slice of departments for pickers. Pass isActive:true to hide inactive ones. */
export function useDepartmentLookup(filters: Omit<DepartmentFilters, 'page' | 'limit'>) {
  return useQuery({
    queryKey: ['departments', 'lookup', filters] as const,
    queryFn: async () => (await departmentContainer.list.execute({ ...filters, limit: LOOKUP_LIMIT })).items,
    placeholderData: (previous) => previous,
  });
}

const toDepartmentMap = (results: readonly { data: Department | undefined }[]): ReadonlyMap<string, Department> =>
  new Map(results.flatMap((r) => (r.data ? [[r.data.id, r.data] as const] : [])));

/** Resolves department names for the ids on the current page (one cached GET per distinct id). */
export function useDepartmentNames(ids: readonly string[]): ReadonlyMap<string, Department> {
  return useQueries({
    queries: [...new Set(ids)].map((id) => ({
      queryKey: ['departments', 'byId', id] as const,
      queryFn: () => departmentContainer.get.execute(id),
      staleTime: NAME_CACHE_MS,
    })),
    combine: toDepartmentMap,
  });
}
