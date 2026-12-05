import { Button } from '@/shared/presentation/components/Button';
import { DataTable, type DataTableColumn } from '@/shared/presentation/components/DataTable';
import { ErrorBanner } from '@/shared/presentation/components/ErrorBanner';
import { Input } from '@/shared/presentation/components/Input';
import { PageHeader } from '@/shared/presentation/components/PageHeader';
import { Pagination } from '@/shared/presentation/components/Pagination';
import { formatDateTime } from '@/shared/presentation/content/formatDateTime';
import type { AuditLogEntry } from '../../../domain/entities/AuditLogEntry';
import { AuditDetailModal } from '../../components/AuditDetailModal';
import { auditContent as t } from '../../content/auditContent';
import styles from './AuditLogPage.module.css';
import { useAuditLogPage } from './useAuditLogPage';

/** View only: renders the model from useAuditLogPage. */
export function AuditLogPage() {
  const m = useAuditLogPage();
  const columns: DataTableColumn<AuditLogEntry>[] = [
    { key: 'when', header: t.columns.when, render: (e) => formatDateTime(e.occurredAt) },
    { key: 'actor', header: t.columns.actor, render: (e) => e.actorEmail ?? t.unknownActor },
    { key: 'action', header: t.columns.action, render: (e) => <strong>{e.action}</strong> },
    { key: 'record', header: t.columns.record, render: (e) => `${e.entityType} ${e.entityId}` },
    { key: 'details', header: t.columns.details, render: (e) => <Button variant="ghost" onClick={() => m.select(e)}>{t.view}</Button> },
  ];
  return (
    <section>
      <PageHeader title={t.title} description={t.description} />
      <div className={styles['filters']}>
        <Input label={t.filters.action.label} placeholder={t.filters.action.placeholder} value={m.filters.action} onChange={(e) => m.changeAction(e.target.value)} />
        <Input label={t.filters.entityType.label} placeholder={t.filters.entityType.placeholder} value={m.filters.entityType} onChange={(e) => m.changeEntityType(e.target.value)} />
        <Input label={t.filters.from.label} type="date" value={m.filters.from} onChange={(e) => m.changeFrom(e.target.value)} />
        <Input label={t.filters.to.label} type="date" value={m.filters.to} onChange={(e) => m.changeTo(e.target.value)} />
      </div>
      {m.hasFilters ? <div className={styles['clear']}><Button variant="ghost" onClick={m.clearFilters}>{t.filters.clear}</Button></div> : null}
      {m.error ? <ErrorBanner message={m.error.message} reference={m.error.reference} /> : null}
      <DataTable columns={columns} rows={m.rows} getRowKey={(e) => e.id} isLoading={m.isLoading} emptyMessage={t.empty} />
      <Pagination page={m.paging.page} totalPages={m.paging.totalPages} total={m.paging.total} onPageChange={m.changePage} />
      {m.selected ? <AuditDetailModal entry={m.selected} onClose={m.closeDetail} /> : null}
    </section>
  );
}
