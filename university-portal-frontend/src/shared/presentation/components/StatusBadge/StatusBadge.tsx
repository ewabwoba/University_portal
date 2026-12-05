import styles from './StatusBadge.module.css';

export interface StatusBadgeProps {
  readonly label: string;
  /** success = green, warning = mustard, danger = red, neutral = grey. Meaning is carried by the label, not colour alone. */
  readonly tone: 'success' | 'warning' | 'danger' | 'neutral';
}

export function StatusBadge({ label, tone }: StatusBadgeProps) {
  return <span className={`${styles['badge']} ${styles[tone]}`}>{label}</span>;
}
