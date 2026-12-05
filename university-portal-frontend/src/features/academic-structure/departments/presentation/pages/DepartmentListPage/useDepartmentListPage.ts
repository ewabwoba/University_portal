import { useState } from 'react';
import { usePermission } from '@/features/identity';
import { Permissions } from '@/shared/domain/types/access';
import { describeAppError, type ErrorView } from '@/shared/presentation/content/describeAppError';
import { useFacultyNames, type Faculty } from '../../../../faculties';
import { useCatalogListState } from '../../../../shared/presentation/hooks/useCatalogListState';
import type { Department } from '../../../domain/entities/Department';
import { useDepartmentList, useUpdateDepartment } from '../../hooks/useDepartments';

const PAGE_SIZE = 10;

/** All state and behaviour for DepartmentListPage. */
export function useDepartmentListPage() {
  const canManage = usePermission(Permissions.STRUCTURE_MANAGE);
  const state = useCatalogListState<Department>();
  const [facultyFilter, setFacultyFilter] = useState<Faculty | null>(null);
  const list = useDepartmentList({
    page: state.page,
    limit: PAGE_SIZE,
    search: state.search,
    ...(facultyFilter ? { facultyId: facultyFilter.id } : {}),
    ...(state.isActive !== undefined ? { isActive: state.isActive } : {}),
  });
  const rows = list.data?.items ?? [];
  const facultyNames = useFacultyNames(rows.map((d) => d.facultyId));
  const toggle = useUpdateDepartment();
  const failure = list.error ?? toggle.error;
  const error: ErrorView | null = failure ? describeAppError(failure) : null;

  return {
    canManage,
    rows,
    facultyName: (id: string): string | undefined => facultyNames.get(id)?.name,
    paging: { page: list.data?.page ?? state.page, totalPages: list.data?.totalPages ?? 1, total: list.data?.total ?? 0 },
    isLoading: list.isPending,
    error,
    searchInput: state.searchInput,
    status: state.status,
    facultyFilter,
    modal: state.modal,
    togglingId: toggle.isPending ? toggle.variables?.id : undefined,
    changeSearch: state.changeSearch,
    changeStatus: state.changeStatus,
    changeFacultyFilter: (faculty: Faculty | null) => { setFacultyFilter(faculty); state.resetPage(); },
    changePage: state.changePage,
    openCreate: state.openCreate,
    openEdit: state.openEdit,
    closeModal: state.closeModal,
    toggleActive: (d: Department) => toggle.mutate({ id: d.id, changes: { isActive: !d.isActive } }),
  };
}
