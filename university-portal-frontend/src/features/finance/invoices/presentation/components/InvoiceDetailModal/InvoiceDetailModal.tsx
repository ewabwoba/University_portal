import { Button } from '@/shared/presentation/components/Button';
import { DataTable, type DataTableColumn } from '@/shared/presentation/components/DataTable';
import { Modal } from '@/shared/presentation/components/Modal';
import { formatMoney } from '@/shared/presentation/content/formatMoney';
import type { Invoice, InvoiceLine } from '../../../domain/entities/Invoice';
import { balanceOf } from '../../../domain/value-objects/invoiceRules';
import { invoiceContent as t } from '../../content/invoiceContent';
import styles from './InvoiceDetailModal.module.css';

export interface InvoiceDetailModalProps {
  readonly invoice: Invoice;
  readonly onClose: () => void;
}

const columns: DataTableColumn<InvoiceLine>[] = [
  { key: 'item', header: t.detail.item, render: (l) => l.name },
  { key: 'amount', header: t.detail.amount, render: (l) => formatMoney(l.amountMinor) },
];

/** View only: itemised invoice with totals. */
export function InvoiceDetailModal({ invoice, onClose }: InvoiceDetailModalProps) {
  return (
    <Modal title={t.detail.title(invoice.number)} onClose={onClose}>
      <dl className={styles['meta']}>
        <dt>{t.detail.student}</dt><dd>{`${invoice.studentName} (${invoice.registrationNumber})`}</dd>
        <dt>{t.detail.semester}</dt><dd>{invoice.semesterLabel}</dd>
      </dl>
      <DataTable columns={columns} rows={invoice.lines} getRowKey={(l) => l.name} emptyMessage={t.empty} />
      <dl className={styles['totals']}>
        <dt>{t.detail.total}</dt><dd>{formatMoney(invoice.totalMinor)}</dd>
        <dt>{t.detail.paid}</dt><dd>{formatMoney(invoice.paidMinor)}</dd>
        <dt className={styles['strong']}>{t.detail.balance}</dt><dd className={styles['strong']}>{formatMoney(balanceOf(invoice))}</dd>
      </dl>
      <div className={styles['actions']}><Button variant="ghost" onClick={onClose}>{t.detail.close}</Button></div>
    </Modal>
  );
}
