import styles from './Button.module.css';
import type { ButtonProps } from './Button.types';

/** Presentational button. `accent` (mustard) is reserved for the single main action on a screen. */
export function Button({ variant = 'primary', loading = false, disabled, children, className, ...rest }: ButtonProps) {
  const classes = [styles['button'], styles[variant], className].filter(Boolean).join(' ');
  return (
    <button {...rest} className={classes} disabled={disabled || loading} aria-busy={loading || undefined}>
      {children}
    </button>
  );
}
