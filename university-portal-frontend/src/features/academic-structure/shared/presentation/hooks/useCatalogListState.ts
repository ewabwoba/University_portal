import { useState } from 'react';
import { isActiveFor, type StatusFilter } from '@/shared/presentation/content/statusFilter';
import { useDebouncedValue } from '@/shared/presentation/hooks/useDebouncedValue';

export type CatalogModalState<T> =
  | { readonly mode: 'closed' }
  | { readonly mode: 'create' }
  | { readonly mode: 'edit'; readonly entity: T };

const SEARCH_DEBOUNCE_MS = 300;

/** Page, debounced search, status filter and modal state shared by every catalogue list page. */
export function useCatalogListState<T>() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [modal, setModal] = useState<CatalogModalState<T>>({ mode: 'closed' });
  const search = useDebouncedValue(searchInput, SEARCH_DEBOUNCE_MS);

  return {
    page,
    search,
    searchInput,
    status,
    isActive: isActiveFor(status),
    modal,
    changePage: setPage,
    /** Call when any filter changes so the user is not left on a page that no longer exists. */
    resetPage: () => setPage(1),
    changeSearch: (value: string) => { setSearchInput(value); setPage(1); },
    changeStatus: (value: StatusFilter) => { setStatus(value); setPage(1); },
    openCreate: () => setModal({ mode: 'create' }),
    openEdit: (entity: T) => setModal({ mode: 'edit', entity }),
    closeModal: () => setModal({ mode: 'closed' }),
  };
}
