import { useState } from 'react';
import { describeAppError, type ErrorView } from '@/shared/presentation/content/describeAppError';
import { useDebouncedValue } from '@/shared/presentation/hooks/useDebouncedValue';
import { REGISTRATION_CATEGORIES, REGISTRATION_STATUSES, type RegistrationCategory, type RegistrationStatus } from '../../../domain/entities/Registration';
import { useRegistrationList } from '../../hooks/useRegistrations';

const PAGE_SIZE = 20;
const SEARCH_DEBOUNCE_MS = 300;
const isCategory = (value: string): value is RegistrationCategory => (REGISTRATION_CATEGORIES as readonly string[]).includes(value);
const isStatus = (value: string): value is RegistrationStatus => (REGISTRATION_STATUSES as readonly string[]).includes(value);

/** All state and behaviour for RegistrationListPage. */
export function useRegistrationListPage() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [semesterId, setSemesterId] = useState('');
  const [category, setCategory] = useState<RegistrationCategory | ''>('');
  const [status, setStatus] = useState<RegistrationStatus | ''>('');
  const search = useDebouncedValue(searchInput, SEARCH_DEBOUNCE_MS);

  const list = useRegistrationList({ page, limit: PAGE_SIZE, search, semesterId, ...(category ? { category } : {}), ...(status ? { status } : {}) });
  const error: ErrorView | null = list.error ? describeAppError(list.error) : null;

  return {
    rows: list.data?.items ?? [],
    paging: { page: list.data?.page ?? page, totalPages: list.data?.totalPages ?? 1, total: list.data?.total ?? 0 },
    isLoading: list.isPending,
    error,
    searchInput,
    semesterId,
    category,
    status,
    categories: REGISTRATION_CATEGORIES,
    statuses: REGISTRATION_STATUSES,
    changePage: setPage,
    changeSearch: (value: string): void => { setSearchInput(value); setPage(1); },
    changeSemester: (value: string): void => { setSemesterId(value); setPage(1); },
    changeCategory: (value: string): void => { setCategory(isCategory(value) ? value : ''); setPage(1); },
    changeStatus: (value: string): void => { setStatus(isStatus(value) ? value : ''); setPage(1); },
  };
}
