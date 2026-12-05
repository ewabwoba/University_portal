import { commonContent } from '../../content/commonContent';
import { Button } from '../Button';
import { ErrorBanner } from '../ErrorBanner';
import { Modal } from '../Modal';
import styles from './ConfirmDialog.module.css';

export interface ConfirmDialogProps {
  readonly title: string;
  readonly message: string;
  readonly confirmLabel?: string;
  readonly isBusy?: boolean;
  /** Shown when the confirmed action failed. */
  readonly error?: string | undefined;
  readonly onConfirm: () => void;
  readonly onClose: () => void;
}

/** Asks the user to confirm an irreversible action. Mount to open; unmount to close. */
export function ConfirmDialog({ title, message, confirmLabel = commonContent.actions.confirm, isBusy = false, error, onConfirm, onClose }: ConfirmDialogProps) {
  return (
    <Modal title={title} onClose={onClose}>
      <div className={styles['body']}>
        {error ? <ErrorBanner message={error} /> : null}
        <p className={styles['message']}>{message}</p>
        <div className={styles['actions']}>
          <Button variant="ghost" onClick={onClose}>{commonContent.actions.cancel}</Button>
          <Button variant="accent" loading={isBusy} onClick={onConfirm}>
            {isBusy ? commonContent.actions.working : confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
