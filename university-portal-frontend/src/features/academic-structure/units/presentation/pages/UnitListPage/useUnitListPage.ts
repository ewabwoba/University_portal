import { usePermission } from '@/features/identity';
import { Permissions } from '@/shared/domain/types/access';
import { describeAppError, type ErrorView } from '@/shared/presentation/content/describeAppError';
import { useCatalogListState } from '../../../../shared/presentation/hooks/useCatalogListState';
import type { Unit } from '../../../domain/entities/Unit';
import { useUnitList, useUpdateUnit } from '../../hooks/useUnits';

const PAGE_SIZE = 10;

/** All state and behaviour for UnitListPage. */
export function useUnitListPage() {
  const canManage = usePermission(Permissions.STRUCTURE_MANAGE);
  const state = useCatalogListState<Unit>();
  const list = useUnitList({
    page: state.page,
    limit: PAGE_SIZE,
    search: state.search,
    ...(state.isActive !== undefined ? { isActive: state.isActive } : {}),
  });
  const toggle = useUpdateUnit();
  const failure = list.error ?? toggle.error;
  const error: ErrorView | null = failure ? describeAppError(failure) : null;

  return {
    canManage,
    rows: list.data?.items ?? [],
    paging: { page: list.data?.page ?? state.page, totalPages: list.data?.totalPages ?? 1, total: list.data?.total ?? 0 },
    isLoading: list.isPending,
    error,
    searchInput: state.searchInput,
    status: state.status,
    modal: state.modal,
    togglingId: toggle.isPending ? toggle.variables?.id : undefined,
    changeSearch: state.changeSearch,
    changeStatus: state.changeStatus,
    changePage: state.changePage,
    openCreate: state.openCreate,
    openEdit: state.openEdit,
    closeModal: state.closeModal,
    toggleActive: (u: Unit) => toggle.mutate({ id: u.id, changes: { isActive: !u.isActive } }),
  };
}
