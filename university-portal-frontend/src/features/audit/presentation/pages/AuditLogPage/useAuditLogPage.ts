import { useState } from 'react';
import { isAppError } from '@/shared/domain/errors/AppError';
import { describeAppError, type ErrorView } from '@/shared/presentation/content/describeAppError';
import { useDebouncedValue } from '@/shared/presentation/hooks/useDebouncedValue';
import type { AuditLogEntry } from '../../../domain/entities/AuditLogEntry';
import { auditContent } from '../../content/auditContent';
import { useAuditLogList } from '../../hooks/useAuditLogs';

const PAGE_SIZE = 20;
const FILTER_DEBOUNCE_MS = 300;

/** All state and behaviour for AuditLogPage. */
export function useAuditLogPage() {
  const [page, setPage] = useState(1);
  const [actionInput, setActionInput] = useState('');
  const [entityTypeInput, setEntityTypeInput] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [selected, setSelected] = useState<AuditLogEntry | null>(null);
  const action = useDebouncedValue(actionInput, FILTER_DEBOUNCE_MS);
  const entityType = useDebouncedValue(entityTypeInput, FILTER_DEBOUNCE_MS);

  const list = useAuditLogList({ page, limit: PAGE_SIZE, action, entityType, from, to });
  const rangeReversed = from !== '' && to !== '' && from > to;
  const error: ErrorView | null = rangeReversed
    ? { message: auditContent.validation.rangeReversed }
    : list.error && !(isAppError(list.error) && list.error.kind === 'validation')
      ? describeAppError(list.error)
      : null;

  const changeFilter = (setter: (value: string) => void) => (value: string): void => { setter(value); setPage(1); };

  return {
    rows: list.data?.items ?? [],
    paging: { page: list.data?.page ?? page, totalPages: list.data?.totalPages ?? 1, total: list.data?.total ?? 0 },
    isLoading: list.isPending,
    error,
    filters: { action: actionInput, entityType: entityTypeInput, from, to },
    hasFilters: actionInput !== '' || entityTypeInput !== '' || from !== '' || to !== '',
    selected,
    changePage: setPage,
    changeAction: changeFilter(setActionInput),
    changeEntityType: changeFilter(setEntityTypeInput),
    changeFrom: changeFilter(setFrom),
    changeTo: changeFilter(setTo),
    clearFilters: (): void => { setActionInput(''); setEntityTypeInput(''); setFrom(''); setTo(''); setPage(1); },
    select: setSelected,
    closeDetail: (): void => setSelected(null),
  };
}
