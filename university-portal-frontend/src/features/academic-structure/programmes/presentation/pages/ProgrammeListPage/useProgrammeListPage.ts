import { useState } from 'react';
import { usePermission } from '@/features/identity';
import { Permissions } from '@/shared/domain/types/access';
import { describeAppError, type ErrorView } from '@/shared/presentation/content/describeAppError';
import { useDepartmentNames, type Department } from '../../../../departments';
import { useCatalogListState } from '../../../../shared/presentation/hooks/useCatalogListState';
import type { Programme } from '../../../domain/entities/Programme';
import { isAwardType, type AwardType } from '../../../domain/value-objects/programmeRules';
import { useProgrammeList, useUpdateProgramme } from '../../hooks/useProgrammes';

const PAGE_SIZE = 10;

/** All state and behaviour for ProgrammeListPage. */
export function useProgrammeListPage() {
  const canManage = usePermission(Permissions.STRUCTURE_MANAGE);
  const state = useCatalogListState<Programme>();
  const [departmentFilter, setDepartmentFilter] = useState<Department | null>(null);
  const [award, setAward] = useState<AwardType | ''>('');
  const list = useProgrammeList({
    page: state.page,
    limit: PAGE_SIZE,
    search: state.search,
    ...(departmentFilter ? { departmentId: departmentFilter.id } : {}),
    ...(award ? { awardType: award } : {}),
    ...(state.isActive !== undefined ? { isActive: state.isActive } : {}),
  });
  const rows = list.data?.items ?? [];
  const departmentNames = useDepartmentNames(rows.map((p) => p.departmentId));
  const toggle = useUpdateProgramme();
  const failure = list.error ?? toggle.error;
  const error: ErrorView | null = failure ? describeAppError(failure) : null;

  return {
    canManage,
    rows,
    departmentName: (id: string): string | undefined => departmentNames.get(id)?.name,
    paging: { page: list.data?.page ?? state.page, totalPages: list.data?.totalPages ?? 1, total: list.data?.total ?? 0 },
    isLoading: list.isPending,
    error,
    searchInput: state.searchInput,
    status: state.status,
    award,
    departmentFilter,
    modal: state.modal,
    togglingId: toggle.isPending ? toggle.variables?.id : undefined,
    changeSearch: state.changeSearch,
    changeStatus: state.changeStatus,
    changeAward: (value: string) => { setAward(isAwardType(value) ? value : ''); state.resetPage(); },
    changeDepartmentFilter: (department: Department | null) => { setDepartmentFilter(department); state.resetPage(); },
    changePage: state.changePage,
    openCreate: state.openCreate,
    openEdit: state.openEdit,
    closeModal: state.closeModal,
    toggleActive: (p: Programme) => toggle.mutate({ id: p.id, changes: { isActive: !p.isActive } }),
  };
}
