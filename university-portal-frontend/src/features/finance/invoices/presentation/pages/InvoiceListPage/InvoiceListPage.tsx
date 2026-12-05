import { SemesterSelect } from '@/features/calendar';
import { Button } from '@/shared/presentation/components/Button';
import { DataTable, type DataTableColumn } from '@/shared/presentation/components/DataTable';
import { ErrorBanner } from '@/shared/presentation/components/ErrorBanner';
import { Input } from '@/shared/presentation/components/Input';
import { PageHeader } from '@/shared/presentation/components/PageHeader';
import { Pagination } from '@/shared/presentation/components/Pagination';
import { Select } from '@/shared/presentation/components/Select';
import { StatusBadge, type StatusBadgeProps } from '@/shared/presentation/components/StatusBadge';
import { formatMoney } from '@/shared/presentation/content/formatMoney';
import type { Invoice, InvoiceStatus } from '../../../domain/entities/Invoice';
import { balanceOf } from '../../../domain/value-objects/invoiceRules';
import { InvoiceDetailModal } from '../../components/InvoiceDetailModal';
import { invoiceContent as t } from '../../content/invoiceContent';
import styles from './InvoiceListPage.module.css';
import { useInvoiceListPage } from './useInvoiceListPage';

const TONE_BY_STATUS: Readonly<Record<InvoiceStatus, StatusBadgeProps['tone']>> = {
  UNPAID: 'warning',
  PARTIALLY_PAID: 'warning',
  PAID: 'success',
  CANCELLED: 'neutral',
};

/** View only: renders the model from useInvoiceListPage. */
export function InvoiceListPage() {
  const m = useInvoiceListPage();
  const statusOptions = [{ value: '', label: t.filters.all }, ...m.statuses.map((s) => ({ value: s, label: t.statuses[s] }))];
  const columns: DataTableColumn<Invoice>[] = [
    { key: 'number', header: t.columns.number, render: (i) => <strong>{i.number}</strong> },
    { key: 'student', header: t.columns.student, render: (i) => (<>{i.studentName}<span className={styles['sub']}>{i.registrationNumber}</span></>) },
    { key: 'semester', header: t.columns.semester, render: (i) => i.semesterLabel },
    { key: 'total', header: t.columns.total, render: (i) => formatMoney(i.totalMinor) },
    { key: 'paid', header: t.columns.paid, render: (i) => formatMoney(i.paidMinor) },
    { key: 'balance', header: t.columns.balance, render: (i) => <strong>{formatMoney(balanceOf(i))}</strong> },
    { key: 'status', header: t.columns.status, render: (i) => <StatusBadge tone={TONE_BY_STATUS[i.status]} label={t.statuses[i.status]} /> },
    { key: 'details', header: t.columns.details, render: (i) => <Button variant="ghost" onClick={() => m.select(i)}>{t.view}</Button> },
  ];
  return (
    <section>
      <PageHeader title={t.title} description={t.description} />
      <div className={styles['filters']}>
        <Input label={t.filters.search} value={m.searchInput} onChange={(e) => m.changeSearch(e.target.value)} />
        <SemesterSelect label={t.filters.semester} value={m.semesterId} onChange={m.changeSemester} emptyLabel={t.filters.allSemesters} />
        <Select label={t.filters.status} options={statusOptions} value={m.status} onChange={(e) => m.changeStatus(e.target.value)} />
      </div>
      {m.error ? <ErrorBanner message={m.error.message} reference={m.error.reference} /> : null}
      <DataTable columns={columns} rows={m.rows} getRowKey={(i) => i.id} isLoading={m.isLoading} emptyMessage={t.empty} />
      <Pagination page={m.paging.page} totalPages={m.paging.totalPages} total={m.paging.total} onPageChange={m.changePage} />
      {m.selected ? <InvoiceDetailModal invoice={m.selected} onClose={m.closeDetail} /> : null}
    </section>
  );
}
