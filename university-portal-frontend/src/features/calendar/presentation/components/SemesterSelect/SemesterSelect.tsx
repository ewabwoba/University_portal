import { Select } from '@/shared/presentation/components/Select';
import { calendarContent } from '../../content/calendarContent';
import { useSemesterOptions } from '../../hooks/useCalendar';

export interface SemesterSelectProps {
  readonly label: string;
  /** Selected semester id, or '' for none. */
  readonly value: string;
  readonly onChange: (semesterId: string) => void;
  /** When set, adds a first option with this label and value '' (for filters). Otherwise a placeholder is shown. */
  readonly emptyLabel?: string;
  readonly error?: string | undefined;
}

const t = calendarContent.semesterSelect;

/** Dropdown of every semester ("2026/2027: Semester 1"), newest first. */
export function SemesterSelect({ label, value, onChange, emptyLabel, error }: SemesterSelectProps) {
  const { options, isLoading } = useSemesterOptions();
  const first = { value: '', label: isLoading ? t.loading : (emptyLabel ?? t.placeholder) };
  return (
    <div>
      <Select
        label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        options={[first, ...options.map((o) => ({ value: o.id, label: t.optionLabel(o.yearName, o.name) }))]}
        aria-invalid={error ? true : undefined}
      />
      {error ? <p role="alert" style={{ margin: '0.25rem 0 0', fontSize: '0.875rem', color: 'var(--color-danger)' }}>{error}</p> : null}
    </div>
  );
}
