import styles from './LoadingState.module.css';

export interface LoadingStateProps {
  readonly label: string;
}

/** Centered busy indicator for pages and guarded routes. */
export function LoadingState({ label }: LoadingStateProps) {
  return (
    <div role="status" className={styles['wrapper']}>
      <span className={styles['spinner']} aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
