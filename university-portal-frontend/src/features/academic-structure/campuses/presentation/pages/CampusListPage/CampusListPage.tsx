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
import type { Campus } from '../../../domain/entities/Campus';
import { CampusFormModal } from '../../components/CampusFormModal';
import { campusContent as t } from '../../content/campusContent';
import styles from './CampusListPage.module.css';
import { useCampusListPage } from './useCampusListPage';

/** View only: renders the model from useCampusListPage. */
export function CampusListPage() {
  const m = useCampusListPage();

  const columns: DataTableColumn<Campus>[] = [
    { key: 'code', header: t.columns.code, render: (c) => <strong>{c.code}</strong> },
    { key: 'name', header: t.columns.name, render: (c) => c.name },
    { key: 'location', header: t.columns.location, render: (c) => c.location ?? t.noLocation },
    {
      key: 'status',
      header: t.columns.status,
      render: (c) => <StatusBadge tone={c.isActive ? 'success' : 'neutral'} label={c.isActive ? commonContent.status.active : commonContent.status.inactive} />,
    },
    ...(m.canManage
      ? [{
          key: 'actions',
          header: t.columns.actions,
          render: (c: Campus) => (
            <div className={styles['rowActions']}>
              <Button variant="ghost" onClick={() => m.openEdit(c)}>{t.edit}</Button>
              <Button variant="ghost" loading={m.togglingId === c.id} onClick={() => m.toggleActive(c)}>
                {c.isActive ? t.deactivate : t.activate}
              </Button>
            </div>
          ),
        }]
      : []),
  ];

  return (
    <section>
      <PageHeader
        title={t.title}
        description={t.description}
        actions={m.canManage ? <Button variant="accent" onClick={m.openCreate}>{t.add}</Button> : null}
      />
      <div className={styles['filters']}>
        <Input label={t.searchLabel} type="search" placeholder={t.searchPlaceholder} value={m.searchInput} onChange={(e) => m.changeSearch(e.target.value)} />
        <Select label={t.statusLabel} options={STATUS_FILTER_OPTIONS} value={m.status} onChange={(e) => m.changeStatus(e.target.value as StatusFilter)} />
      </div>
      {m.error ? <ErrorBanner message={m.error.message} reference={m.error.reference} /> : null}
      <DataTable columns={columns} rows={m.rows} getRowKey={(c) => c.id} isLoading={m.isLoading} emptyMessage={t.empty} />
      <Pagination page={m.paging.page} totalPages={m.paging.totalPages} total={m.paging.total} onPageChange={m.changePage} />
      {m.modal.mode !== 'closed' ? (
        <CampusFormModal campus={m.modal.mode === 'edit' ? m.modal.entity : null} onClose={m.closeModal} />
      ) : null}
    </section>
  );
}
