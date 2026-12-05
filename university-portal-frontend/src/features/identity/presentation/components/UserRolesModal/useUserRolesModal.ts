import { useState } from 'react';
import { isAppError } from '@/shared/domain/errors/AppError';
import { describeAppError, type ErrorView } from '@/shared/presentation/content/describeAppError';
import { SELF_DEMOTE_CODE } from '../../../application/use-cases/manageUsers';
import type { ManagedUser } from '../../../domain/entities/ManagedUser';
import { rolesChanged } from '../../../domain/value-objects/userRules';
import { userAdminContent } from '../../content/userAdminContent';
import { useAssignRoles, useRoles } from '../../hooks/useUserAdmin';

/** Logic for UserRolesModal: edit the role set of one user. */
export function useUserRolesModal(user: ManagedUser, actorId: string, onDone: () => void) {
  const roles = useRoles();
  const assign = useAssignRoles();
  const [selected, setSelected] = useState<readonly string[]>(user.roles);
  const [error, setError] = useState<ErrorView | null>(null);
  const [rolesError, setRolesError] = useState<string | undefined>(undefined);

  const save = async (): Promise<void> => {
    setError(null);
    setRolesError(undefined);
    try {
      await assign.mutateAsync({ user, actorId, roles: selected });
      onDone();
    } catch (failure) {
      if (isAppError(failure) && failure.code === SELF_DEMOTE_CODE) setError({ message: userAdminContent.validation.selfDemote });
      else if (isAppError(failure) && failure.fieldErrors.some((f) => f.field === 'roles')) setRolesError(userAdminContent.validation.rolesRequired);
      else setError(describeAppError(failure));
    }
  };

  return {
    options: (roles.data ?? []).map((role) => role.name),
    rolesLoading: roles.isPending,
    selected,
    setSelected,
    changed: rolesChanged(user.roles, selected),
    isSaving: assign.isPending,
    error,
    rolesError,
    save,
  };
}
