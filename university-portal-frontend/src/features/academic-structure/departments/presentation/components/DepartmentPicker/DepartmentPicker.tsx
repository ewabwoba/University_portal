import { SearchableSelect } from '@/shared/presentation/components/SearchableSelect';
import type { Faculty } from '../../../../faculties';
import type { Department } from '../../../domain/entities/Department';
import { departmentContent as t } from '../../content/departmentContent';
import styles from './DepartmentPicker.module.css';
import { useDepartmentPicker } from './useDepartmentPicker';

export interface DepartmentPickerProps {
  readonly selected: Department | null;
  readonly onChange: (department: Department | null) => void;
  readonly label?: string;
  readonly error?: string | undefined;
  /** Hide inactive departments (use when creating records under a department). */
  readonly onlyActive?: boolean;
}

const facultyOption = (f: Faculty) => ({ value: f.id, label: `${f.name} (${f.code})` });
const departmentOption = (d: Department) => ({ value: d.id, label: `${d.name} (${d.code})` });

/** Pick a department: optionally narrow by faculty, then search by code or name. View only. */
export function DepartmentPicker({ selected, onChange, label = t.picker.departmentLabel, error, onlyActive = false }: DepartmentPickerProps) {
  const p = useDepartmentPicker(onlyActive);
  return (
    <div className={styles['picker']}>
      <SearchableSelect
        label={t.picker.facultyLabel}
        placeholder={t.picker.facultyPlaceholder}
        options={p.faculties.map(facultyOption)}
        selected={p.faculty ? facultyOption(p.faculty) : null}
        onSelect={(option) => p.changeFaculty(option ? (p.faculties.find((f) => f.id === option.value) ?? null) : null)}
        onSearchChange={p.changeFacultySearch}
        isLoading={p.facultiesLoading}
      />
      <SearchableSelect
        label={label}
        placeholder={t.picker.placeholder}
        options={p.departments.map(departmentOption)}
        selected={selected ? departmentOption(selected) : null}
        onSelect={(option) => onChange(option ? (p.departments.find((d) => d.id === option.value) ?? null) : null)}
        onSearchChange={p.changeSearch}
        isLoading={p.departmentsLoading}
        error={error}
      />
    </div>
  );
}
