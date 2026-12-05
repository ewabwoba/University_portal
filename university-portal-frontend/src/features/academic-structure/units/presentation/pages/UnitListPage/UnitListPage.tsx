import { Button } from '@/shared/presentation/components/Button';
import { DataTable, type DataTableColumn } from '@/shared/presentation/components/DataTable';
import { ErrorBanner } from '@/shared/presentation/components/ErrorBanner';
import { Input } from '@/shared/presentation/components/Input';
import { PageHeader } from '@/shared/presentation/components/PageHeader';
import { Pagination } from '@/shared/presentation/components/Pagination';
import { Select } from '@/shared/presentation/components/Select';
import { StatusBadge } from '@/shared/presentation/components/StatusBadge';
import { commonContent } from '@/shared/presentation/content/commonContent';
import { STATUS_FILTER_OPTIONS, type StatusFilter } from '@/shared/presentation/content/statusFilter';
import type { Unit } from '../../../domain/entities/Unit';
import { UnitFormModal } from '../../components/UnitFormModal';
import { unitContent as t } from '../../content/unitContent';
import styles from './UnitListPage.module.css';
import { useUnitListPage } from './useUnitListPage';

/** View only: renders the model from useUnitListPage. */
export function UnitListPage() {
  const m = useUnitListPage();

  const columns: DataTableColumn<Unit>[] = [
    { key: 'code', header: t.columns.code, render: (u) => <strong>{u.code}</strong> },
    { key: 'name', header: t.columns.name, render: (u) => u.name },
    { key: 'credits', header: t.columns.credits, render: (u) => u.creditPoints },
    {
      key: 'status',
      header: t.columns.status,
      render: (u) => <StatusBadge tone={u.isActive ? 'success' : 'neutral'} label={u.isActive ? commonContent.status.active : commonContent.status.inactive} />,
    },
    ...(m.canManage
      ? [{
          key: 'actions',
          header: t.columns.actions,
          render: (u: Unit) => (
            <div className={styles['rowActions']}>
              <Button variant="ghost" onClick={() => m.openEdit(u)}>{t.edit}</Button>
              <Button variant="ghost" loading={m.togglingId === u.id} onClick={() => m.toggleActive(u)}>
                {u.isActive ? t.deactivate : t.activate}
              </Button>
            </div>
          ),
        }]
      : []),
  ];

  return (
    <section>
      <PageHeader title={t.title} description={t.description} actions={m.canManage ? <Button variant="accent" onClick={m.openCreate}>{t.add}</Button> : null} />
      <div className={styles['filters']}>
        <Input label={t.searchLabel} type="search" placeholder={t.searchPlaceholder} value={m.searchInput} onChange={(e) => m.changeSearch(e.target.value)} />
        <Select label={t.statusLabel} options={STATUS_FILTER_OPTIONS} value={m.status} onChange={(e) => m.changeStatus(e.target.value as StatusFilter)} />
      </div>
      {m.error ? <ErrorBanner message={m.error.message} reference={m.error.reference} /> : null}
      <DataTable columns={columns} rows={m.rows} getRowKey={(u) => u.id} isLoading={m.isLoading} emptyMessage={t.empty} />
      <Pagination page={m.paging.page} totalPages={m.paging.totalPages} total={m.paging.total} onPageChange={m.changePage} />
      {m.modal.mode !== 'closed' ? <UnitFormModal unit={m.modal.mode === 'edit' ? m.modal.entity : null} onClose={m.closeModal} /> : null}
    </section>
  );
}
