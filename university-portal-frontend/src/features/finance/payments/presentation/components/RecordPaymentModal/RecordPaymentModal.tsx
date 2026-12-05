import { Button } from '@/shared/presentation/components/Button';
import { ErrorBanner } from '@/shared/presentation/components/ErrorBanner';
import { Input } from '@/shared/presentation/components/Input';
import { Modal } from '@/shared/presentation/components/Modal';
import { Select } from '@/shared/presentation/components/Select';
import { commonContent } from '@/shared/presentation/content/commonContent';
import { PAYMENT_CHANNELS } from '../../../domain/entities/Payment';
import { paymentContent as t } from '../../content/paymentContent';
import styles from './RecordPaymentModal.module.css';
import { useRecordPaymentModal } from './useRecordPaymentModal';

export interface RecordPaymentModalProps {
  readonly onClose: () => void;
}

const CHANNEL_OPTIONS = [
  { value: '', label: t.form.channelPlaceholder },
  ...PAYMENT_CHANNELS.map((c) => ({ value: c, label: t.channels[c] })),
];

/** View only. Mount to open; unmount to close. */
export function RecordPaymentModal({ onClose }: RecordPaymentModalProps) {
  const m = useRecordPaymentModal(onClose);
  const { register, formState: { errors } } = m.form;
  return (
    <Modal title={t.form.title} onClose={onClose}>
      <form className={styles['form']} onSubmit={m.onSubmit} noValidate>
        {m.formError ? <ErrorBanner message={m.formError.message} reference={m.formError.reference} /> : null}
        <p className={styles['notice']}>{t.form.notice}</p>
        <Input label={t.form.registrationNumber} autoComplete="off" error={errors.registrationNumber?.message} {...register('registrationNumber')} />
        <div className={styles['row']}>
          <Input label={t.form.amount} inputMode="decimal" error={errors.amount?.message} {...register('amount')} />
          <Select label={t.form.channel} options={CHANNEL_OPTIONS} {...register('channel')} />
        </div>
        {errors.channel?.message ? <p role="alert" className={styles['error']}>{errors.channel.message}</p> : null}
        <Input label={t.form.reference} autoComplete="off" error={errors.reference?.message} {...register('reference')} />
        <p className={styles['hint']}>{t.form.referenceHint}</p>
        <Input label={t.form.receivedOn} type="date" error={errors.receivedOn?.message} {...register('receivedOn')} />
        <div className={styles['actions']}>
          <Button type="button" variant="ghost" onClick={onClose}>{commonContent.actions.cancel}</Button>
          <Button type="submit" variant="accent" loading={m.isSubmitting}>{m.isSubmitting ? t.form.submitting : t.form.submit}</Button>
        </div>
      </form>
    </Modal>
  );
}
