import { useId, useState, type KeyboardEvent } from 'react';
import { searchableSelectContent as content } from '../../content/searchableSelectContent';
import styles from './SearchableSelect.module.css';

export interface SearchableSelectOption {
  readonly value: string;
  readonly label: string;
}

export interface SearchableSelectProps {
  readonly label: string;
  /** Current matches for the typed text (the caller fetches them). */
  readonly options: readonly SearchableSelectOption[];
  /** Kept separately from `options` so the chosen label survives new searches. */
  readonly selected: SearchableSelectOption | null;
  readonly onSelect: (option: SearchableSelectOption | null) => void;
  /** Called on every keystroke; the caller debounces and fetches. */
  readonly onSearchChange: (text: string) => void;
  readonly placeholder?: string;
  readonly isLoading?: boolean;
  readonly error?: string | undefined;
  readonly disabled?: boolean;
}

/**
 * Accessible combobox (ARIA 1.2 list autocomplete) for picking one record from a large, server-searched set.
 * Keyboard: Arrow Up/Down move, Enter selects, Escape closes.
 */
export function SearchableSelect({
  label, options, selected, onSelect, onSearchChange, placeholder, isLoading = false, error, disabled = false,
}: SearchableSelectProps) {
  const baseId = useId();
  const listboxId = `${baseId}-listbox`;
  const errorId = `${baseId}-error`;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const close = (): void => { setOpen(false); setQuery(''); onSearchChange(''); };
  const choose = (option: SearchableSelectOption): void => { onSelect(option); close(); };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((i) => Math.min(i + 1, options.length - 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (event.key === 'Enter' && open) {
      event.preventDefault();
      const option = options[activeIndex];
      if (option) choose(option);
    } else if (event.key === 'Escape') {
      close();
    }
  };

  const activeOption = options[activeIndex];
  return (
    <div className={styles['field']}>
      <label htmlFor={baseId} className={styles['label']}>{label}</label>
      <div className={styles['control']}>
        <input
          id={baseId}
          role="combobox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={open && activeOption ? `${baseId}-opt-${activeOption.value}` : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={styles['input']}
          autoComplete="off"
          disabled={disabled}
          placeholder={selected ? undefined : (placeholder ?? content.typeToSearch)}
          value={open ? query : (selected?.label ?? '')}
          onFocus={() => setOpen(true)}
          onBlur={close}
          onChange={(e) => { setQuery(e.target.value); setActiveIndex(0); setOpen(true); onSearchChange(e.target.value); }}
          onKeyDown={onKeyDown}
        />
        {selected && !disabled ? (
          <button type="button" className={styles['clear']} aria-label={content.clear} onClick={() => onSelect(null)}>×</button>
        ) : null}
        {open ? (
          <ul id={listboxId} role="listbox" aria-label={label} className={styles['list']}>
            {isLoading ? <li className={styles['note']}>{content.loading}</li> : null}
            {!isLoading && options.length === 0 ? <li className={styles['note']}>{content.empty}</li> : null}
            {options.map((option, index) => (
              <li
                key={option.value}
                id={`${baseId}-opt-${option.value}`}
                role="option"
                aria-selected={option.value === selected?.value}
                className={index === activeIndex ? `${styles['option']} ${styles['active']}` : styles['option']}
                // mouseDown (not click) so the input keeps focus and onBlur does not close the list first
                onMouseDown={(e) => { e.preventDefault(); choose(option); }}
                onMouseEnter={() => setActiveIndex(index)}
              >
                {option.label}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      {error ? <p id={errorId} className={styles['error']}>{error}</p> : null}
    </div>
  );
}
