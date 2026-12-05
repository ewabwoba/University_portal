import { useId } from 'react';
import styles from './Input.module.css';
import type { InputProps } from './Input.types';

/** Labelled text input. Works with react-hook-form's `register` (ref is forwarded as a prop in React 19). */
export function Input({ label, error, id, className, ...rest }: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;
  return (
    <div className={[styles['field'], className].filter(Boolean).join(' ')}>
      <label htmlFor={inputId} className={styles['label']}>{label}</label>
      <input
        {...rest}
        id={inputId}
        className={styles['input']}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
      />
      {error ? <p id={errorId} className={styles['error']}>{error}</p> : null}
    </div>
  );
}
