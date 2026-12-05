import { SearchableSelect } from '@/shared/presentation/components/SearchableSelect';
import type { Department } from '../../../../departments';
import type { Programme } from '../../../domain/entities/Programme';
import { programmeContent as t } from '../../content/programmeContent';
import styles from './ProgrammePicker.module.css';
import { useProgrammePicker } from './useProgrammePicker';

export interface ProgrammePickerProps {
  readonly selected: Programme | null;
  readonly onChange: (programme: Programme | null) => void;
  readonly label?: string;
  readonly error?: string | undefined;
  readonly onlyActive?: boolean;
}

const departmentOption = (d: Department) => ({ value: d.id, label: `${d.name} (${d.code})` });
const programmeOption = (p: Programme) => ({ value: p.id, label: `${p.name} (${p.code})` });

/** Pick a programme: optionally narrow by department, then search by code or name. View only. */
export function ProgrammePicker({ selected, onChange, label = t.picker.programmeLabel, error, onlyActive = false }: ProgrammePickerProps) {
  const p = useProgrammePicker(onlyActive);
  return (
    <div className={styles['picker']}>
      <SearchableSelect
        label={t.picker.departmentLabel}
        placeholder={t.picker.departmentPlaceholder}
        options={p.departments.map(departmentOption)}
        selected={p.department ? departmentOption(p.department) : null}
        onSelect={(option) => p.changeDepartment(option ? (p.departments.find((d) => d.id === option.value) ?? null) : null)}
        onSearchChange={p.changeDepartmentSearch}
        isLoading={p.departmentsLoading}
      />
      <SearchableSelect
        label={label}
        placeholder={t.picker.placeholder}
        options={p.programmes.map(programmeOption)}
        selected={selected ? programmeOption(selected) : null}
        onSelect={(option) => onChange(option ? (p.programmes.find((x) => x.id === option.value) ?? null) : null)}
        onSearchChange={p.changeSearch}
        isLoading={p.programmesLoading}
        error={error}
      />
    </div>
  );
}
