import { Select } from '@/shared/presentation/components/Select';
import { SearchableSelect } from '@/shared/presentation/components/SearchableSelect';
import type { Faculty } from '../../../domain/entities/Faculty';
import { facultyContent as t } from '../../content/facultyContent';
import styles from './FacultyPicker.module.css';
import { useFacultyPicker } from './useFacultyPicker';

export interface FacultyPickerProps {
  readonly selected: Faculty | null;
  readonly onChange: (faculty: Faculty | null) => void;
  readonly label?: string;
  readonly error?: string | undefined;
  /** Hide inactive faculties (use when creating new records under a faculty). */
  readonly onlyActive?: boolean;
}

const toOption = (f: Faculty) => ({ value: f.id, label: `${f.name} (${f.code})` });

/** Pick a faculty: optionally narrow by campus, then search by code or name. View only. */
export function FacultyPicker({ selected, onChange, label = t.picker.facultyLabel, error, onlyActive = false }: FacultyPickerProps) {
  const p = useFacultyPicker(onlyActive);
  const campusOptions = [{ value: '', label: t.picker.anyCampus }, ...p.campuses.map((c) => ({ value: c.id, label: c.name }))];
  return (
    <div className={styles['picker']}>
      <Select label={t.picker.campusLabel} options={campusOptions} value={p.campusId} onChange={(e) => p.changeCampus(e.target.value)} />
      <SearchableSelect
        label={label}
        placeholder={t.picker.placeholder}
        options={p.faculties.map(toOption)}
        selected={selected ? toOption(selected) : null}
        onSelect={(option) => onChange(option ? (p.faculties.find((f) => f.id === option.value) ?? null) : null)}
        onSearchChange={p.changeSearch}
        isLoading={p.isLoading}
        error={error}
      />
    </div>
  );
}
