import { useState } from 'react';
import { usePermission } from '@/features/identity';
import { Permissions } from '@/shared/domain/types/access';
import { describeAppError, type ErrorView } from '@/shared/presentation/content/describeAppError';
import { useCampusOptions } from '../../../../campuses';
import { useCatalogListState } from '../../../../shared/presentation/hooks/useCatalogListState';
import type { Faculty } from '../../../domain/entities/Faculty';
import { useFacultyList, useUpdateFaculty } from '../../hooks/useFaculties';

const PAGE_SIZE = 10;

/** All state and behaviour for FacultyListPage. */
export function useFacultyListPage() {
  const canManage = usePermission(Permissions.STRUCTURE_MANAGE);
  const state = useCatalogListState<Faculty>();
  const [campusId, setCampusId] = useState('');
  const campuses = useCampusOptions();
  const list = useFacultyList({
    page: state.page,
    limit: PAGE_SIZE,
    search: state.search,
    campusId,
    ...(state.isActive !== undefined ? { isActive: state.isActive } : {}),
  });
  const toggle = useUpdateFaculty();
  const campusList = campuses.data ?? [];
  const campusNameById = new Map(campusList.map((c) => [c.id, c.name]));
  const failure = list.error ?? toggle.error ?? campuses.error;
  const error: ErrorView | null = failure ? describeAppError(failure) : null;

  return {
    canManage,
    campuses: campusList,
    campusNameById,
    rows: list.data?.items ?? [],
    paging: { page: list.data?.page ?? state.page, totalPages: list.data?.totalPages ?? 1, total: list.data?.total ?? 0 },
    isLoading: list.isPending,
    error,
    searchInput: state.searchInput,
    status: state.status,
    campusId,
    modal: state.modal,
    togglingId: toggle.isPending ? toggle.variables?.id : undefined,
    changeSearch: state.changeSearch,
    changeStatus: state.changeStatus,
    changeCampus: (value: string) => { setCampusId(value); state.resetPage(); },
    changePage: state.changePage,
    openCreate: state.openCreate,
    openEdit: state.openEdit,
    closeModal: state.closeModal,
    toggleActive: (faculty: Faculty) => toggle.mutate({ id: faculty.id, changes: { isActive: !faculty.isActive } }),
  };
}
