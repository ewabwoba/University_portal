import { SemesterSelect } from '@/features/calendar';
import { DataTable, type DataTableColumn } from '@/shared/presentation/components/DataTable';
import { ErrorBanner } from '@/shared/presentation/components/ErrorBanner';
import { Input } from '@/shared/presentation/components/Input';
import { PageHeader } from '@/shared/presentation/components/PageHeader';
import { Pagination } from '@/shared/presentation/components/Pagination';
import { Select } from '@/shared/presentation/components/Select';
import { StatusBadge } from '@/shared/presentation/components/StatusBadge';
import { formatDateTime } from '@/shared/presentation/content/formatDateTime';
import type { Registration } from '../../../domain/entities/Registration';
import { RegistrationCategoryBadge } from '../../components/RegistrationCategoryBadge';
import { registrationContent } from '../../content/registrationContent';
import styles from './RegistrationListPage.module.css';
import { useRegistrationListPage } from './useRegistrationListPage';

const t = registrationContent.list;

/** View only: renders the model from useRegistrationListPage. */
export function RegistrationListPage() {
  const m = useRegistrationListPage();
  const categoryOptions = [{ value: '', label: t.filters.all }, ...m.categories.map((c) => ({ value: c, label: registrationContent.categories[c] }))];
  const statusOptions = [{ value: '', label: t.filters.all }, ...m.statuses.map((s) => ({ value: s, label: registrationContent.statuses[s] }))];
  const columns: DataTableColumn<Registration>[] = [
    { key: 'student', header: t.columns.student, render: (r) => (<>{r.studentName}<span className={styles['sub']}>{r.registrationNumber}</span></>) },
    { key: 'unit', header: t.columns.unit, render: (r) => (<><strong>{r.unitCode}</strong><span className={styles['sub']}>{r.unitName}</span></>) },
    { key: 'semester', header: t.columns.semester, render: (r) => r.semesterLabel },
    { key: 'type', header: t.columns.type, render: (r) => <RegistrationCategoryBadge category={r.category} /> },
    { key: 'status', header: t.columns.status, render: (r) => <StatusBadge tone={r.status === 'REGISTERED' ? 'success' : 'neutral'} label={registrationContent.statuses[r.status]} /> },
    { key: 'registeredOn', header: t.columns.registeredOn, render: (r) => formatDateTime(r.registeredAt) },
  ];
  return (
    <section>
      <PageHeader title={t.title} description={t.description} />
      <div className={styles['filters']}>
        <Input label={t.filters.search} value={m.searchInput} onChange={(e) => m.changeSearch(e.target.value)} />
        <SemesterSelect label={t.filters.semester} value={m.semesterId} onChange={m.changeSemester} emptyLabel={t.filters.allSemesters} />
        <Select label={t.filters.category} options={categoryOptions} value={m.category} onChange={(e) => m.changeCategory(e.target.value)} />
        <Select label={t.filters.status} options={statusOptions} value={m.status} onChange={(e) => m.changeStatus(e.target.value)} />
      </div>
      {m.error ? <ErrorBanner message={m.error.message} reference={m.error.reference} /> : null}
      <DataTable columns={columns} rows={m.rows} getRowKey={(r) => r.id} isLoading={m.isLoading} emptyMessage={t.empty} />
      <Pagination page={m.paging.page} totalPages={m.paging.totalPages} total={m.paging.total} onPageChange={m.changePage} />
    </section>
  );
}
