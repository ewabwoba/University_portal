import { useState } from 'react';
import { describeAppError, type ErrorView } from '@/shared/presentation/content/describeAppError';
import { useDebouncedValue } from '@/shared/presentation/hooks/useDebouncedValue';
import { INVOICE_STATUSES, type Invoice, type InvoiceStatus } from '../../../domain/entities/Invoice';
import { useInvoiceList } from '../../hooks/useInvoices';

const PAGE_SIZE = 20;
const SEARCH_DEBOUNCE_MS = 300;
const isStatus = (value: string): value is InvoiceStatus => (INVOICE_STATUSES as readonly string[]).includes(value);

/** All state and behaviour for InvoiceListPage. */
export function useInvoiceListPage() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [semesterId, setSemesterId] = useState('');
  const [status, setStatus] = useState<InvoiceStatus | ''>('');
  const [selected, setSelected] = useState<Invoice | null>(null);
  const search = useDebouncedValue(searchInput, SEARCH_DEBOUNCE_MS);

  const list = useInvoiceList({ page, limit: PAGE_SIZE, search, semesterId, ...(status ? { status } : {}) });
  const error: ErrorView | null = list.error ? describeAppError(list.error) : null;

  return {
    rows: list.data?.items ?? [],
    paging: { page: list.data?.page ?? page, totalPages: list.data?.totalPages ?? 1, total: list.data?.total ?? 0 },
    isLoading: list.isPending,
    error,
    searchInput,
    semesterId,
    status,
    statuses: INVOICE_STATUSES,
    selected,
    changePage: setPage,
    changeSearch: (value: string): void => { setSearchInput(value); setPage(1); },
    changeSemester: (value: string): void => { setSemesterId(value); setPage(1); },
    changeStatus: (value: string): void => { setStatus(isStatus(value) ? value : ''); setPage(1); },
    select: setSelected,
    closeDetail: (): void => setSelected(null),
  };
}
