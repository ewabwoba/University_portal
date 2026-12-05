import { usePermission } from '@/features/identity';
import { Permissions } from '@/shared/domain/types/access';
import { describeAppError, type ErrorView } from '@/shared/presentation/content/describeAppError';
import type { Campus } from '../../../domain/entities/Campus';
import { useCatalogListState } from '../../../../shared/presentation/hooks/useCatalogListState';
import { useCampusList, useUpdateCampus } from '../../hooks/useCampuses';

const PAGE_SIZE = 10;

/** All state and behaviour for CampusListPage. */
export function useCampusListPage() {
  const canManage = usePermission(Permissions.STRUCTURE_MANAGE);
  const state = useCatalogListState<Campus>();
  const list = useCampusList({
    page: state.page,
    limit: PAGE_SIZE,
    search: state.search,
    ...(state.isActive !== undefined ? { isActive: state.isActive } : {}),
  });
  const toggle = useUpdateCampus();
  const error: ErrorView | null = list.error ? describeAppError(list.error) : toggle.error ? describeAppError(toggle.error) : null;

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
    toggleActive: (campus: Campus) => toggle.mutate({ id: campus.id, changes: { isActive: !campus.isActive } }),
  };
}
