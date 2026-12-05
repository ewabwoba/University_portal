import { useState } from 'react';
import type { Unit } from '@/features/academic-structure/units';
import { usePermission } from '@/features/identity';
import { Permissions } from '@/shared/domain/types/access';
import { describeAppError, type ErrorView } from '@/shared/presentation/content/describeAppError';
import type { Offering } from '../../../domain/entities/Offering';
import { isOfferingStatus, type OfferingStatus } from '../../../domain/value-objects/offeringRules';
import { describeOfferingError } from '../../content/describeOfferingError';
import { useOfferingList, useUpdateOffering } from '../../hooks/useOfferings';

const PAGE_SIZE = 10;

export type OfferingModal =
  | { readonly mode: 'closed' }
  | { readonly mode: 'create' }
  | { readonly mode: 'edit'; readonly offering: Offering }
  | { readonly mode: 'cancel'; readonly offering: Offering };

/** All state and behaviour for OfferingListPage. */
export function useOfferingListPage() {
  const canManage = usePermission(Permissions.OFFERING_MANAGE);
  const [page, setPage] = useState(1);
  const [semesterId, setSemesterId] = useState('');
  const [unit, setUnit] = useState<Unit | null>(null);
  const [status, setStatus] = useState<OfferingStatus | ''>('');
  const [modal, setModal] = useState<OfferingModal>({ mode: 'closed' });
  const list = useOfferingList({ page, limit: PAGE_SIZE, semesterId, unitId: unit?.id, ...(status ? { status } : {}) });
  const cancel = useUpdateOffering();
  const error: ErrorView | null = list.error ? describeAppError(list.error) : null;

  const resetPageAnd = <T,>(set: (value: T) => void) => (value: T): void => { set(value); setPage(1); };

  return {
    canManage,
    rows: list.data?.items ?? [],
    paging: { page: list.data?.page ?? page, totalPages: list.data?.totalPages ?? 1, total: list.data?.total ?? 0 },
    isLoading: list.isPending,
    error,
    semesterId,
    unit,
    status,
    modal,
    cancelError: cancel.error ? describeOfferingError(cancel.error).message : undefined,
    isCancelling: cancel.isPending,
    changeSemester: resetPageAnd(setSemesterId),
    changeUnit: resetPageAnd(setUnit),
    changeStatus: (value: string) => { setStatus(isOfferingStatus(value) ? value : ''); setPage(1); },
    changePage: setPage,
    openCreate: () => setModal({ mode: 'create' }),
    openEdit: (offering: Offering) => setModal({ mode: 'edit', offering }),
    openCancel: (offering: Offering) => { cancel.reset(); setModal({ mode: 'cancel', offering }); },
    closeModal: () => setModal({ mode: 'closed' }),
    confirmCancel: (offering: Offering) =>
      cancel.mutate({ offering, changes: { status: 'CANCELLED' } }, { onSuccess: () => setModal({ mode: 'closed' }) }),
  };
}
