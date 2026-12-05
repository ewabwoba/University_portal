import { useState } from 'react';
import { usePermission } from '@/features/identity';
import { Permissions } from '@/shared/domain/types/access';
import { describeAppError, type ErrorView } from '@/shared/presentation/content/describeAppError';
import { useFeeStructureList } from '../../hooks/useFeeStructures';

const PAGE_SIZE = 10;

/** All state and behaviour for FeeStructureListPage. */
export function useFeeStructureListPage() {
  const canManage = usePermission(Permissions.FEE_STRUCTURE_MANAGE);
  const [page, setPage] = useState(1);
  const [semesterId, setSemesterId] = useState('');
  const [category, setCategory] = useState('');
  const [creating, setCreating] = useState(false);

  const list = useFeeStructureList({ page, limit: PAGE_SIZE, semesterId, category });
  const error: ErrorView | null = list.error ? describeAppError(list.error) : null;

  return {
    canManage,
    rows: list.data?.items ?? [],
    paging: { page: list.data?.page ?? page, totalPages: list.data?.totalPages ?? 1, total: list.data?.total ?? 0 },
    isLoading: list.isPending,
    error,
    semesterId,
    category,
    creating,
    changePage: setPage,
    changeSemester: (value: string): void => { setSemesterId(value); setPage(1); },
    changeCategory: (value: string): void => { setCategory(value); setPage(1); },
    openCreate: (): void => setCreating(true),
    closeCreate: (): void => setCreating(false),
  };
}
