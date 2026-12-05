import { useState } from 'react';
import { usePermission } from '@/features/identity';
import { Permissions } from '@/shared/domain/types/access';
import { describeAppError, type ErrorView } from '@/shared/presentation/content/describeAppError';
import { useDebouncedValue } from '@/shared/presentation/hooks/useDebouncedValue';
import { PAYMENT_CHANNELS, PAYMENT_STATUSES, type Payment, type PaymentChannel, type PaymentStatus } from '../../../domain/entities/Payment';
import { canAllocate } from '../../../domain/value-objects/paymentRules';
import { usePaymentList } from '../../hooks/usePayments';

const PAGE_SIZE = 20;
const SEARCH_DEBOUNCE_MS = 300;

type ModalState =
  | { readonly mode: 'closed' }
  | { readonly mode: 'record' }
  | { readonly mode: 'allocate'; readonly payment: Payment };

const isChannel = (value: string): value is PaymentChannel => (PAYMENT_CHANNELS as readonly string[]).includes(value);
const isStatus = (value: string): value is PaymentStatus => (PAYMENT_STATUSES as readonly string[]).includes(value);

/** All state and behaviour for PaymentListPage. */
export function usePaymentListPage() {
  const canRecord = usePermission(Permissions.PAYMENT_RECORD);
  const mayAllocate = usePermission(Permissions.PAYMENT_ALLOCATE);
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [channel, setChannel] = useState<PaymentChannel | ''>('');
  const [status, setStatus] = useState<PaymentStatus | ''>('');
  const [modal, setModal] = useState<ModalState>({ mode: 'closed' });
  const search = useDebouncedValue(searchInput, SEARCH_DEBOUNCE_MS);

  const list = usePaymentList({ page, limit: PAGE_SIZE, search, ...(channel ? { channel } : {}), ...(status ? { status } : {}) });
  const error: ErrorView | null = list.error ? describeAppError(list.error) : null;

  return {
    canRecord,
    canAllocateRow: (payment: Payment): boolean => mayAllocate && canAllocate(payment),
    rows: list.data?.items ?? [],
    paging: { page: list.data?.page ?? page, totalPages: list.data?.totalPages ?? 1, total: list.data?.total ?? 0 },
    isLoading: list.isPending,
    error,
    searchInput,
    channel,
    status,
    channels: PAYMENT_CHANNELS,
    statuses: PAYMENT_STATUSES,
    modal,
    changePage: setPage,
    changeSearch: (value: string): void => { setSearchInput(value); setPage(1); },
    changeChannel: (value: string): void => { setChannel(isChannel(value) ? value : ''); setPage(1); },
    changeStatus: (value: string): void => { setStatus(isStatus(value) ? value : ''); setPage(1); },
    openRecord: (): void => setModal({ mode: 'record' }),
    openAllocate: (payment: Payment): void => setModal({ mode: 'allocate', payment }),
    closeModal: (): void => setModal({ mode: 'closed' }),
  };
}
