import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { userAdminContainer } from '../../userAdmin.container';
import type { AssignRolesInput, ChangeUserStatusInput } from '../../application/use-cases/manageUsers';
import type { NewUser, UserFilters } from '../../domain/repositories/UserAdminRepository';

export const userKeys = {
  all: ['users'] as const,
  list: (filters: UserFilters) => ['users', 'list', filters] as const,
  roles: ['users', 'roles'] as const,
};

export function useUserList(filters: UserFilters) {
  return useQuery({
    queryKey: userKeys.list(filters),
    queryFn: () => userAdminContainer.list.execute(filters),
    placeholderData: (previous) => previous,
  });
}

/** Roles change rarely, so they are cached for the session. */
export function useRoles() {
  return useQuery({ queryKey: userKeys.roles, queryFn: () => userAdminContainer.listRoles.execute(), staleTime: Infinity });
}

export function useCreateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: NewUser) => userAdminContainer.create.execute(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: userKeys.all }),
  });
}

export function useAssignRoles() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: AssignRolesInput) => userAdminContainer.assignRoles.execute(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: userKeys.all }),
  });
}

export function useChangeUserStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ChangeUserStatusInput) => userAdminContainer.changeStatus.execute(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: userKeys.all }),
  });
}
