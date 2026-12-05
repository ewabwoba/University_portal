import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { studentContainer } from '../../students.container';
import type { ChangeStatusInput, UpdateContactInput } from '../../application/use-cases/manageStudents';
import type { StudentFilters } from '../../domain/repositories/StudentRepository';
import type { RawAdmission } from '../../domain/value-objects/studentRules';

export const studentKeys = {
  all: ['students'] as const,
  list: (filters: StudentFilters) => ['students', 'list', filters] as const,
};

export function useStudentList(filters: StudentFilters) {
  return useQuery({
    queryKey: studentKeys.list(filters),
    queryFn: () => studentContainer.list.execute(filters),
    placeholderData: (previous) => previous,
  });
}

export function useAdmitStudent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: RawAdmission) => studentContainer.admit.execute(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: studentKeys.all }),
  });
}

export function useUpdateStudentContact() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateContactInput) => studentContainer.updateContact.execute(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: studentKeys.all }),
  });
}

export function useChangeStudentStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ChangeStatusInput) => studentContainer.changeStatus.execute(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: studentKeys.all }),
  });
}
