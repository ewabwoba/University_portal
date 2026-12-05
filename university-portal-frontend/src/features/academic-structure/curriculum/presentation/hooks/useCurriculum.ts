import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { AddEntryInput } from '../../application/use-cases/addEntry';
import type { RemoveEntryInput } from '../../application/use-cases/removeEntry';
import type { SetPrerequisitesInput } from '../../application/use-cases/setPrerequisites';
import type { UpdateEntryInput } from '../../application/use-cases/updateEntry';
import { curriculumContainer } from '../../curriculum.container';

export const curriculumKeys = {
  all: ['curriculum'] as const,
  view: (programmeId: string | undefined, version: number | undefined) => ['curriculum', programmeId, version] as const,
};

/** The curriculum of one programme version. Disabled until both are known. */
export function useCurriculum(programmeId: string | undefined, version: number | undefined) {
  return useQuery({
    queryKey: curriculumKeys.view(programmeId, version),
    queryFn: () => curriculumContainer.view.execute({ programmeId: programmeId as string, version: version as number }),
    enabled: programmeId !== undefined && version !== undefined,
  });
}

/** Every write re-reads the curriculum because write responses lack unit details. */
function useCurriculumMutation<TInput>(run: (input: TInput) => Promise<void>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: run,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: curriculumKeys.all }),
  });
}

export const useAddEntry = () => useCurriculumMutation((input: AddEntryInput) => curriculumContainer.addEntry.execute(input));
export const useUpdateEntry = () => useCurriculumMutation((input: UpdateEntryInput) => curriculumContainer.updateEntry.execute(input));
export const useRemoveEntry = () => useCurriculumMutation((input: RemoveEntryInput) => curriculumContainer.removeEntry.execute(input));
export const useSetPrerequisites = () => useCurriculumMutation((input: SetPrerequisitesInput) => curriculumContainer.setPrerequisites.execute(input));
