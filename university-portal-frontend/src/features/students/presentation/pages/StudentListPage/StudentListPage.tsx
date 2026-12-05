import { Button } from '@/shared/presentation/components/Button';
import { DataTable, type DataTableColumn } from '@/shared/presentation/components/DataTable';
import { ErrorBanner } from '@/shared/presentation/components/ErrorBanner';
import { Input } from '@/shared/presentation/components/Input';
import { PageHeader } from '@/shared/presentation/components/PageHeader';
import { Pagination } from '@/shared/presentation/components/Pagination';
import { Select } from '@/shared/presentation/components/Select';
import { StatusBadge, type StatusBadgeProps } from '@/shared/presentation/components/StatusBadge';
import type { Student, StudentStatus } from '../../../domain/entities/Student';
import { StudentContactModal } from '../../components/StudentContactModal';
import { StudentFormModal } from '../../components/StudentFormModal';
import { StudentStatusModal } from '../../components/StudentStatusModal';
import { studentContent as t } from '../../content/studentContent';
import styles from './StudentListPage.module.css';
import { useStudentListPage } from './useStudentListPage';

const TONE_BY_STATUS: Readonly<Record<StudentStatus, StatusBadgeProps['tone']>> = {
  ACTIVE: 'success',
  DEFERRED: 'warning',
  SUSPENDED: 'danger',
  GRADUATED: 'neutral',
  DISCONTINUED: 'neutral',
};

/** View only: renders the model from useStudentListPage. */
export function StudentListPage() {
  const m = useStudentListPage();
  const statusOptions = [{ value: '', label: t.filters.all }, ...m.statuses.map((s) => ({ value: s, label: t.statuses[s] }))];
  const categoryOptions = [{ value: '', label: t.filters.all }, ...m.categories.map((c) => ({ value: c, label: t.categories[c] }))];

  const columns: DataTableColumn<Student>[] = [
    { key: 'regNo', header: t.columns.regNo, render: (s) => <strong>{s.registrationNumber}</strong> },
    {
      key: 'student',
      header: t.columns.student,
      render: (s) => (
        <>
          {`${s.firstName} ${s.lastName}`}
          <span className={styles['sub']}>{s.email}</span>
        </>
      ),
    },
    { key: 'programme', header: t.columns.programme, render: (s) => (<>{s.programmeName}<span className={styles['sub']}>{s.campusName}</span></>) },
    { key: 'category', header: t.columns.category, render: (s) => t.categories[s.category] },
    { key: 'status', header: t.columns.status, render: (s) => <StatusBadge tone={TONE_BY_STATUS[s.status]} label={t.statuses[s.status]} /> },
    ...(m.canManage
      ? [{
          key: 'actions',
          header: t.columns.actions,
          render: (s: Student) => (
            <div className={styles['actions']}>
              <Button variant="ghost" onClick={() => m.openContact(s)}>{t.actions.contact}</Button>
              <Button variant="ghost" onClick={() => m.openStatus(s)}>{t.actions.status}</Button>
            </div>
          ),
        } satisfies DataTableColumn<Student>]
      : []),
  ];

  return (
    <section>
      <PageHeader
        title={t.title}
        description={t.description}
        actions={m.canManage ? <Button variant="accent" onClick={m.openAdmit}>{t.admit}</Button> : null}
      />
      <div className={styles['filters']}>
        <Input label={t.filters.search} value={m.searchInput} onChange={(e) => m.changeSearch(e.target.value)} />
        <Select label={t.filters.status} options={statusOptions} value={m.status} onChange={(e) => m.changeStatus(e.target.value)} />
        <Select label={t.filters.category} options={categoryOptions} value={m.category} onChange={(e) => m.changeCategory(e.target.value)} />
      </div>
      {m.error ? <ErrorBanner message={m.error.message} reference={m.error.reference} /> : null}
      <DataTable columns={columns} rows={m.rows} getRowKey={(s) => s.id} isLoading={m.isLoading} emptyMessage={t.empty} />
      <Pagination page={m.paging.page} totalPages={m.paging.totalPages} total={m.paging.total} onPageChange={m.changePage} />
      {m.modal.mode === 'admit' ? <StudentFormModal onClose={m.closeModal} /> : null}
      {m.modal.mode === 'contact' ? <StudentContactModal student={m.modal.student} onClose={m.closeModal} /> : null}
      {m.modal.mode === 'status' ? <StudentStatusModal student={m.modal.student} onClose={m.closeModal} /> : null}
    </section>
  );
}
