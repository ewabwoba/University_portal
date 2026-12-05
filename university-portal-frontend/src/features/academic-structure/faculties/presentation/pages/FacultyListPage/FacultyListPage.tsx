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
import type { Faculty } from '../../../domain/entities/Faculty';
import { FacultyFormModal } from '../../components/FacultyFormModal';
import { facultyContent as t } from '../../content/facultyContent';
import styles from './FacultyListPage.module.css';
import { useFacultyListPage } from './useFacultyListPage';

/** View only: renders the model from useFacultyListPage. */
export function FacultyListPage() {
  const m = useFacultyListPage();
  const campusOptions = [{ value: '', label: t.allCampuses }, ...m.campuses.map((c) => ({ value: c.id, label: c.name }))];

  const columns: DataTableColumn<Faculty>[] = [
    { key: 'code', header: t.columns.code, render: (f) => <strong>{f.code}</strong> },
    { key: 'name', header: t.columns.name, render: (f) => f.name },
    { key: 'campus', header: t.columns.campus, render: (f) => m.campusNameById.get(f.campusId) ?? t.unknownCampus },
    {
      key: 'status',
      header: t.columns.status,
      render: (f) => <StatusBadge tone={f.isActive ? 'success' : 'neutral'} label={f.isActive ? commonContent.status.active : commonContent.status.inactive} />,
    },
    ...(m.canManage
      ? [{
          key: 'actions',
          header: t.columns.actions,
          render: (f: Faculty) => (
            <div className={styles['rowActions']}>
              <Button variant="ghost" onClick={() => m.openEdit(f)}>{t.edit}</Button>
              <Button variant="ghost" loading={m.togglingId === f.id} onClick={() => m.toggleActive(f)}>
                {f.isActive ? t.deactivate : t.activate}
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
        <Select label={t.campusFilterLabel} options={campusOptions} value={m.campusId} onChange={(e) => m.changeCampus(e.target.value)} />
        <Select label={t.statusLabel} options={STATUS_FILTER_OPTIONS} value={m.status} onChange={(e) => m.changeStatus(e.target.value as StatusFilter)} />
      </div>
      {m.error ? <ErrorBanner message={m.error.message} reference={m.error.reference} /> : null}
      <DataTable columns={columns} rows={m.rows} getRowKey={(f) => f.id} isLoading={m.isLoading} emptyMessage={t.empty} />
      <Pagination page={m.paging.page} totalPages={m.paging.totalPages} total={m.paging.total} onPageChange={m.changePage} />
      {m.modal.mode !== 'closed' ? (
        <FacultyFormModal faculty={m.modal.mode === 'edit' ? m.modal.entity : null} campuses={m.campuses} onClose={m.closeModal} />
      ) : null}
    </section>
  );
}
