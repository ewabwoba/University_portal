import { Button } from '@/shared/presentation/components/Button';
import { DataTable, type DataTableColumn } from '@/shared/presentation/components/DataTable';
import { ErrorBanner } from '@/shared/presentation/components/ErrorBanner';
import { Input } from '@/shared/presentation/components/Input';
import { PageHeader } from '@/shared/presentation/components/PageHeader';
import { Pagination } from '@/shared/presentation/components/Pagination';
import { Select } from '@/shared/presentation/components/Select';
import { StatusBadge, type StatusBadgeProps } from '@/shared/presentation/components/StatusBadge';
import { formatDateTime } from '@/shared/presentation/content/formatDateTime';
import { formatMoney } from '@/shared/presentation/content/formatMoney';
import type { Payment, PaymentStatus } from '../../../domain/entities/Payment';
import { unallocatedOf } from '../../../domain/value-objects/paymentRules';
import { AllocatePaymentModal } from '../../components/AllocatePaymentModal';
import { RecordPaymentModal } from '../../components/RecordPaymentModal';
import { paymentContent as t } from '../../content/paymentContent';
import styles from './PaymentListPage.module.css';
import { usePaymentListPage } from './usePaymentListPage';

const TONE_BY_STATUS: Readonly<Record<PaymentStatus, StatusBadgeProps['tone']>> = {
  PENDING: 'warning',
  CONFIRMED: 'success',
  FAILED: 'danger',
  REVERSED: 'neutral',
};

/** View only: renders the model from usePaymentListPage. */
export function PaymentListPage() {
  const m = usePaymentListPage();
  const channelOptions = [{ value: '', label: t.filters.all }, ...m.channels.map((c) => ({ value: c, label: t.channels[c] }))];
  const statusOptions = [{ value: '', label: t.filters.all }, ...m.statuses.map((s) => ({ value: s, label: t.statuses[s] }))];

  const columns: DataTableColumn<Payment>[] = [
    { key: 'reference', header: t.columns.reference, render: (p) => <strong>{p.reference}</strong> },
    { key: 'student', header: t.columns.student, render: (p) => (<>{p.studentName}<span className={styles['sub']}>{p.registrationNumber}</span></>) },
    { key: 'channel', header: t.columns.channel, render: (p) => t.channels[p.channel] },
    { key: 'status', header: t.columns.status, render: (p) => <StatusBadge tone={TONE_BY_STATUS[p.status]} label={t.statuses[p.status]} /> },
    { key: 'amount', header: t.columns.amount, render: (p) => formatMoney(p.amountMinor) },
    { key: 'unallocated', header: t.columns.unallocated, render: (p) => formatMoney(unallocatedOf(p)) },
    { key: 'received', header: t.columns.received, render: (p) => formatDateTime(p.receivedAt) },
    { key: 'receipt', header: t.columns.receipt, render: (p) => p.receiptNumber ?? t.noReceipt },
    {
      key: 'actions',
      header: t.columns.actions,
      render: (p) => (m.canAllocateRow(p) ? <Button variant="ghost" onClick={() => m.openAllocate(p)}>{t.allocate}</Button> : null),
    },
  ];

  return (
    <section>
      <PageHeader
        title={t.title}
        description={t.description}
        actions={m.canRecord ? <Button variant="accent" onClick={m.openRecord}>{t.record}</Button> : null}
      />
      <div className={styles['filters']}>
        <Input label={t.filters.search} value={m.searchInput} onChange={(e) => m.changeSearch(e.target.value)} />
        <Select label={t.filters.channel} options={channelOptions} value={m.channel} onChange={(e) => m.changeChannel(e.target.value)} />
        <Select label={t.filters.status} options={statusOptions} value={m.status} onChange={(e) => m.changeStatus(e.target.value)} />
      </div>
      {m.error ? <ErrorBanner message={m.error.message} reference={m.error.reference} /> : null}
      <DataTable columns={columns} rows={m.rows} getRowKey={(p) => p.id} isLoading={m.isLoading} emptyMessage={t.empty} />
      <Pagination page={m.paging.page} totalPages={m.paging.totalPages} total={m.paging.total} onPageChange={m.changePage} />
      {m.modal.mode === 'record' ? <RecordPaymentModal onClose={m.closeModal} /> : null}
      {m.modal.mode === 'allocate' ? <AllocatePaymentModal payment={m.modal.payment} onClose={m.closeModal} /> : null}
    </section>
  );
}
