import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { UpdateProgrammeInput } from '../../application/use-cases/updateProgramme';
import type { NewProgramme, ProgrammeFilters } from '../../domain/repositories/ProgrammeRepository';
import { programmeContainer } from '../../programmes.container';

export const programmeKeys = {
  all: ['programmes'] as const,
  list: (filters: ProgrammeFilters) => ['programmes', 'list', filters] as const,
};

export function useProgrammeList(filters: ProgrammeFilters) {
  return useQuery({
    queryKey: programmeKeys.list(filters),
    queryFn: () => programmeContainer.list.execute(filters),
    placeholderData: (previous) => previous,
  });
}

export function useCreateProgramme() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: NewProgramme) => programmeContainer.create.execute(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: programmeKeys.all }),
  });
}

export function useUpdateProgramme() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateProgrammeInput) => programmeContainer.update.execute(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: programmeKeys.all }),
  });
}

const LOOKUP_LIMIT = 20;

/** One programme by id (e.g. from a URL). Disabled until an id is given. */
export function useProgramme(id: string | null | undefined) {
  return useQuery({
    queryKey: ['programmes', 'byId', id] as const,
    queryFn: () => programmeContainer.get.execute(id as string),
    enabled: typeof id === 'string' && id !== '',
  });
}

/** Small server-searched slice of programmes for pickers. */
export function useProgrammeLookup(filters: Omit<ProgrammeFilters, 'page' | 'limit'>) {
  return useQuery({
    queryKey: ['programmes', 'lookup', filters] as const,
    queryFn: async () => (await programmeContainer.list.execute({ ...filters, limit: LOOKUP_LIMIT })).items,
    placeholderData: (previous) => previous,
  });
}
