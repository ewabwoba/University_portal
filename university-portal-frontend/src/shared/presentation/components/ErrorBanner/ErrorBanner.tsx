import styles from './ErrorBanner.module.css';

export interface ErrorBannerProps {
  readonly message: string;
  /** Support reference shown to help trace the failure in backend logs. */
  readonly reference?: string | undefined;
}

/** Page- or form-level error message. */
export function ErrorBanner({ message, reference }: ErrorBannerProps) {
  return (
    <div role="alert" className={styles['banner']}>
      <p className={styles['message']}>{message}</p>
      {reference ? <p className={styles['reference']}>Reference: {reference}</p> : null}
    </div>
  );
}
