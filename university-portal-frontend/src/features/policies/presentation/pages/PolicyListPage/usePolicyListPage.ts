import { useState } from 'react';
import { usePermission } from '@/features/identity';
import { Permissions } from '@/shared/domain/types/access';
import { describeAppError, type ErrorView } from '@/shared/presentation/content/describeAppError';
import { POLICY_STATUSES, type Policy, type PolicyStatus } from '../../../domain/entities/Policy';
import { POLICY_TYPE_KEYS, isPolicyTypeKey, type PolicyTypeKey } from '../../../domain/value-objects/policyTypes';
import { usePolicyList } from '../../hooks/usePolicies';

const PAGE_SIZE = 10;

type ModalState =
  | { readonly mode: 'closed' }
  | { readonly mode: 'draft' }
  | { readonly mode: 'review'; readonly policy: Policy };

const isStatus = (value: string): value is PolicyStatus => (POLICY_STATUSES as readonly string[]).includes(value);

/** All state and behaviour for PolicyListPage. */
export function usePolicyListPage() {
  const canDraft = usePermission(Permissions.POLICY_DRAFT);
  const canApprove = usePermission(Permissions.POLICY_APPROVE);
  const [page, setPage] = useState(1);
  const [type, setType] = useState<PolicyTypeKey | ''>('');
  const [status, setStatus] = useState<PolicyStatus | ''>('');
  const [modal, setModal] = useState<ModalState>({ mode: 'closed' });

  const list = usePolicyList({ page, limit: PAGE_SIZE, ...(type ? { type } : {}), ...(status ? { status } : {}) });
  const error: ErrorView | null = list.error ? describeAppError(list.error) : null;

  return {
    canDraft,
    canApprove,
    rows: list.data?.items ?? [],
    paging: { page: list.data?.page ?? page, totalPages: list.data?.totalPages ?? 1, total: list.data?.total ?? 0 },
    isLoading: list.isPending,
    error,
    type,
    status,
    modal,
    typeKeys: POLICY_TYPE_KEYS,
    statuses: POLICY_STATUSES,
    changePage: setPage,
    changeType: (value: string): void => { setType(isPolicyTypeKey(value) ? value : ''); setPage(1); },
    changeStatus: (value: string): void => { setStatus(isStatus(value) ? value : ''); setPage(1); },
    openDraft: (): void => setModal({ mode: 'draft' }),
    openReview: (policy: Policy): void => setModal({ mode: 'review', policy }),
    closeModal: (): void => setModal({ mode: 'closed' }),
  };
}
