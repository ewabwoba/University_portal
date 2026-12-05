import { useState } from 'react';
import { useDebouncedValue } from '@/shared/presentation/hooks/useDebouncedValue';
import { useDepartmentLookup, type Department } from '../../../../departments';
import type { Programme } from '../../../domain/entities/Programme';
import { useProgrammeLookup } from '../../hooks/useProgrammes';

const SEARCH_DEBOUNCE_MS = 300;

/** Logic for ProgrammePicker: an optional department narrows the programme search. */
export function useProgrammePicker(onlyActive: boolean) {
  const [department, setDepartment] = useState<Department | null>(null);
  const [departmentSearch, setDepartmentSearch] = useState('');
  const [search, setSearch] = useState('');
  const debouncedDepartment = useDebouncedValue(departmentSearch, SEARCH_DEBOUNCE_MS);
  const debouncedSearch = useDebouncedValue(search, SEARCH_DEBOUNCE_MS);
  const departments = useDepartmentLookup({ search: debouncedDepartment.trim() || undefined });
  const programmes = useProgrammeLookup({
    search: debouncedSearch.trim() || undefined,
    departmentId: department?.id,
    ...(onlyActive ? { isActive: true } : {}),
  });
  return {
    department,
    departments: (departments.data ?? []) as readonly Department[],
    departmentsLoading: departments.isFetching,
    programmes: (programmes.data ?? []) as readonly Programme[],
    programmesLoading: programmes.isFetching,
    changeDepartment: setDepartment,
    changeDepartmentSearch: setDepartmentSearch,
    changeSearch: setSearch,
  };
}
