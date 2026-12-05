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
import { FacultyPicker } from '../../../../faculties';
import type { Department } from '../../../domain/entities/Department';
import { DepartmentFormModal } from '../../components/DepartmentFormModal';
import { departmentContent as t } from '../../content/departmentContent';
import styles from './DepartmentListPage.module.css';
import { useDepartmentListPage } from './useDepartmentListPage';

/** View only: renders the model from useDepartmentListPage. */
export function DepartmentListPage() {
  const m = useDepartmentListPage();

  const columns: DataTableColumn<Department>[] = [
    { key: 'code', header: t.columns.code, render: (d) => <strong>{d.code}</strong> },
    { key: 'name', header: t.columns.name, render: (d) => d.name },
    { key: 'faculty', header: t.columns.faculty, render: (d) => m.facultyName(d.facultyId) ?? t.unknownFaculty },
    {
      key: 'status',
      header: t.columns.status,
      render: (d) => <StatusBadge tone={d.isActive ? 'success' : 'neutral'} label={d.isActive ? commonContent.status.active : commonContent.status.inactive} />,
    },
    ...(m.canManage
      ? [{
          key: 'actions',
          header: t.columns.actions,
          render: (d: Department) => (
            <div className={styles['rowActions']}>
              <Button variant="ghost" onClick={() => m.openEdit(d)}>{t.edit}</Button>
              <Button variant="ghost" loading={m.togglingId === d.id} onClick={() => m.toggleActive(d)}>
                {d.isActive ? t.deactivate : t.activate}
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
      <div className={styles['facultyFilter']}>
        <FacultyPicker label={t.filterFacultyLabel} selected={m.facultyFilter} onChange={m.changeFacultyFilter} />
      </div>
      {m.error ? <ErrorBanner message={m.error.message} reference={m.error.reference} /> : null}
      <DataTable columns={columns} rows={m.rows} getRowKey={(d) => d.id} isLoading={m.isLoading} emptyMessage={t.empty} />
      <Pagination page={m.paging.page} totalPages={m.paging.totalPages} total={m.paging.total} onPageChange={m.changePage} />
      {m.modal.mode !== 'closed' ? (
        <DepartmentFormModal
          department={m.modal.mode === 'edit' ? m.modal.entity : null}
          facultyName={m.modal.mode === 'edit' ? (m.facultyName(m.modal.entity.facultyId) ?? t.unknownFaculty) : ''}
          onClose={m.closeModal}
        />
      ) : null}
    </section>
  );
}
