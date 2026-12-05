import { Button } from '@/shared/presentation/components/Button';
import { ErrorBanner } from '@/shared/presentation/components/ErrorBanner';
import { Input } from '@/shared/presentation/components/Input';
import { Modal } from '@/shared/presentation/components/Modal';
import { commonContent } from '@/shared/presentation/content/commonContent';
import { formatMoney } from '@/shared/presentation/content/formatMoney';
import type { Payment } from '../../../domain/entities/Payment';
import { paymentContent as t } from '../../content/paymentContent';
import styles from './AllocatePaymentModal.module.css';
import { useAllocatePaymentModal } from './useAllocatePaymentModal';

export interface AllocatePaymentModalProps {
  readonly payment: Payment;
  readonly onClose: () => void;
}

/** View only. Split a confirmed payment across a student's open invoices. */
export function AllocatePaymentModal({ payment, onClose }: AllocatePaymentModalProps) {
  const m = useAllocatePaymentModal(payment, onClose);
  const text = t.allocateModal;
  const error = m.formError ?? m.loadError;
  return (
    <Modal title={text.title(payment.reference)} onClose={onClose}>
      <div className={styles['body']}>
        {error ? <ErrorBanner message={error.message} reference={error.reference} /> : null}
        <dl className={styles['summary']}>
          <dt>{text.available}</dt><dd>{formatMoney(m.unallocatedMinor)}</dd>
          <dt>{text.allocating}</dt><dd>{formatMoney(m.allocatingMinor)}</dd>
          <dt>{text.remaining}</dt><dd className={m.remainingMinor < 0 ? styles['over'] : undefined}>{formatMoney(m.remainingMinor)}</dd>
        </dl>
        {m.isLoading ? <p>{text.loading}</p> : null}
        {!m.isLoading && m.invoices.length === 0 ? <p>{text.none}</p> : null}
        {m.invoices.map((invoice) => (
          <div key={invoice.id} className={styles['invoice']}>
            <Input
              label={text.amountLabel(invoice.number)}
              inputMode="decimal"
              value={m.amounts[invoice.id] ?? ''}
              error={m.issueFor(invoice.id)}
              onChange={(e) => m.setAmount(invoice.id, e.target.value)}
            />
            <Button variant="ghost" onClick={() => m.fillMax(invoice)}>{text.fillMax}</Button>
            <p className={styles['sub']}>{`${text.invoice(invoice.number, invoice.semesterLabel)}. ${text.balance(formatMoney(invoice.balanceMinor))}`}</p>
          </div>
        ))}
        {m.totalIssue ? <p role="alert" className={styles['error']}>{m.totalIssue}</p> : null}
        <div className={styles['actions']}>
          <Button variant="ghost" onClick={onClose}>{commonContent.actions.cancel}</Button>
          <Button variant="accent" loading={m.isWorking} disabled={m.invoices.length === 0} onClick={() => void m.submit()}>
            {m.isWorking ? text.submitting : text.submit}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
