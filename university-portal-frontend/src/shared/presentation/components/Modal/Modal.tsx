import { useEffect, useId, useRef, type ReactNode } from 'react';
import { commonContent } from '../../content/commonContent';
import styles from './Modal.module.css';

export interface ModalProps {
  readonly title: string;
  readonly onClose: () => void;
  readonly children: ReactNode;
}

/** Accessible modal on the native <dialog> element (focus trap and Esc handled by the browser). Mount it to open it. */
export function Modal({ title, onClose, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);
  return (
    <dialog ref={ref} className={styles['dialog']} aria-labelledby={titleId} onClose={onClose}>
      <header className={styles['header']}>
        <h2 id={titleId} className={styles['title']}>{title}</h2>
        <button type="button" className={styles['close']} aria-label={commonContent.modal.close} onClick={onClose}>
          ×
        </button>
      </header>
      {children}
    </dialog>
  );
}
