import { useState } from 'react';
import { SearchableSelect } from '@/shared/presentation/components/SearchableSelect';
import { useDebouncedValue } from '@/shared/presentation/hooks/useDebouncedValue';
import type { Unit } from '../../../domain/entities/Unit';
import { unitContent as t } from '../../content/unitContent';
import { useUnitLookup } from '../../hooks/useUnits';

export interface UnitPickerProps {
  readonly selected: Unit | null;
  readonly onChange: (unit: Unit | null) => void;
  readonly label?: string;
  readonly error?: string | undefined;
  /** Hide inactive units (use when adding units to a curriculum). */
  readonly onlyActive?: boolean;
}

const SEARCH_DEBOUNCE_MS = 300;
const toOption = (u: Unit) => ({ value: u.id, label: `${u.code}: ${u.name}` });

/** Search-and-pick a single unit by code or name. */
export function UnitPicker({ selected, onChange, label = t.picker.label, error, onlyActive = false }: UnitPickerProps) {
  const [search, setSearch] = useState('');
  const debounced = useDebouncedValue(search, SEARCH_DEBOUNCE_MS);
  const lookup = useUnitLookup({ search: debounced.trim() || undefined, ...(onlyActive ? { isActive: true } : {}) });
  const units = lookup.data ?? [];
  return (
    <SearchableSelect
      label={label}
      placeholder={t.picker.placeholder}
      options={units.map(toOption)}
      selected={selected ? toOption(selected) : null}
      onSelect={(option) => onChange(option ? (units.find((u) => u.id === option.value) ?? null) : null)}
      onSearchChange={setSearch}
      isLoading={lookup.isFetching}
      error={error}
    />
  );
}
