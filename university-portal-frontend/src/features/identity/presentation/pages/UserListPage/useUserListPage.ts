import { useState } from 'react';
import { isAppError } from '@/shared/domain/errors/AppError';
import { describeAppError, type ErrorView } from '@/shared/presentation/content/describeAppError';
import { useDebouncedValue } from '@/shared/presentation/hooks/useDebouncedValue';
import { SELF_SUSPEND_CODE } from '../../../application/use-cases/manageUsers';
import { USER_STATUSES, type ManagedUser, type UserStatus } from '../../../domain/entities/ManagedUser';
import { canChangeStatusOf } from '../../../domain/value-objects/userRules';
import { userAdminContent } from '../../content/userAdminContent';
import { useAuth } from '../../hooks/useAuth';
import { useChangeUserStatus, useRoles, useUserList } from '../../hooks/useUserAdmin';

const PAGE_SIZE = 20;
const SEARCH_DEBOUNCE_MS = 300;

type ModalState =
  | { readonly mode: 'closed' }
  | { readonly mode: 'create' }
  | { readonly mode: 'roles'; readonly user: ManagedUser }
  | { readonly mode: 'status'; readonly user: ManagedUser };

const isStatus = (value: string): value is UserStatus => (USER_STATUSES as readonly string[]).includes(value);

/** All state and behaviour for UserListPage. */
export function useUserListPage() {
  const { user: me } = useAuth();
  const actorId = me?.id ?? '';
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState<UserStatus | ''>('');
  const [modal, setModal] = useState<ModalState>({ mode: 'closed' });
  const [statusError, setStatusError] = useState<string | undefined>(undefined);
  const search = useDebouncedValue(searchInput, SEARCH_DEBOUNCE_MS);

  const list = useUserList({ page, limit: PAGE_SIZE, search, role, ...(status ? { status } : {}) });
  const roles = useRoles();
  const changeStatus = useChangeUserStatus();
  const error: ErrorView | null = list.error ? describeAppError(list.error) : null;

  const confirmStatus = async (target: ManagedUser): Promise<void> => {
    setStatusError(undefined);
    try {
      await changeStatus.mutateAsync({ user: target, actorId, status: target.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE' });
      setModal({ mode: 'closed' });
    } catch (failure) {
      setStatusError(isAppError(failure) && failure.code === SELF_SUSPEND_CODE
        ? userAdminContent.validation.selfSuspend
        : describeAppError(failure).message);
    }
  };

  const reset = <T,>(setter: (value: T) => void) => (value: T): void => { setter(value); setPage(1); };

  return {
    actorId,
    rows: list.data?.items ?? [],
    paging: { page: list.data?.page ?? page, totalPages: list.data?.totalPages ?? 1, total: list.data?.total ?? 0 },
    isLoading: list.isPending,
    error,
    roleNames: (roles.data ?? []).map((r) => r.name),
    searchInput,
    role,
    status,
    statuses: USER_STATUSES,
    modal,
    statusError,
    isChangingStatus: changeStatus.isPending,
    canChangeStatus: (target: ManagedUser): boolean => canChangeStatusOf(target, actorId),
    changePage: setPage,
    changeSearch: reset(setSearchInput),
    changeRole: reset(setRole),
    changeStatusFilter: (value: string): void => { setStatus(isStatus(value) ? value : ''); setPage(1); },
    openCreate: (): void => setModal({ mode: 'create' }),
    openRoles: (user: ManagedUser): void => setModal({ mode: 'roles', user }),
    openStatus: (user: ManagedUser): void => { setStatusError(undefined); setModal({ mode: 'status', user }); },
    closeModal: (): void => setModal({ mode: 'closed' }),
    confirmStatus,
  };
}
