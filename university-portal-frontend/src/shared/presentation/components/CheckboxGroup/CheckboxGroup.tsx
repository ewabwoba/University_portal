import { useId } from 'react';
import styles from './CheckboxGroup.module.css';

export interface CheckboxOption {
  readonly value: string;
  readonly label: string;
}

export interface CheckboxGroupProps {
  readonly legend: string;
  readonly options: readonly CheckboxOption[];
  readonly value: readonly string[];
  readonly onChange: (next: readonly string[]) => void;
  readonly error?: string | undefined;
  readonly disabled?: boolean;
}

/** Labelled set of checkboxes for choosing several values (for example roles). Controlled. */
export function CheckboxGroup({ legend, options, value, onChange, error, disabled = false }: CheckboxGroupProps) {
  const baseId = useId();
  const toggle = (optionValue: string): void =>
    onChange(value.includes(optionValue) ? value.filter((v) => v !== optionValue) : [...value, optionValue]);
  return (
    <fieldset className={styles['group']} aria-invalid={error ? true : undefined} disabled={disabled}>
      <legend className={styles['legend']}>{legend}</legend>
      {options.map((option) => {
        const id = `${baseId}-${option.value}`;
        return (
          <label key={option.value} htmlFor={id} className={styles['option']}>
            <input id={id} type="checkbox" checked={value.includes(option.value)} onChange={() => toggle(option.value)} />
            {option.label}
          </label>
        );
      })}
      {error ? <p role="alert" className={styles['error']}>{error}</p> : null}
    </fieldset>
  );
}
