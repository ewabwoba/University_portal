import { useState } from 'react';
import { useDebouncedValue } from '@/shared/presentation/hooks/useDebouncedValue';
import { useFacultyLookup, type Faculty } from '../../../../faculties';
import type { Department } from '../../../domain/entities/Department';
import { useDepartmentLookup } from '../../hooks/useDepartments';

const SEARCH_DEBOUNCE_MS = 300;

/** Logic for DepartmentPicker: an optional faculty narrows the department search. */
export function useDepartmentPicker(onlyActive: boolean) {
  const [faculty, setFaculty] = useState<Faculty | null>(null);
  const [facultySearch, setFacultySearch] = useState('');
  const [search, setSearch] = useState('');
  const debouncedFaculty = useDebouncedValue(facultySearch, SEARCH_DEBOUNCE_MS);
  const debouncedSearch = useDebouncedValue(search, SEARCH_DEBOUNCE_MS);
  const faculties = useFacultyLookup({ search: debouncedFaculty.trim() || undefined });
  const departments = useDepartmentLookup({
    search: debouncedSearch.trim() || undefined,
    facultyId: faculty?.id,
    ...(onlyActive ? { isActive: true } : {}),
  });
  return {
    faculty,
    faculties: (faculties.data ?? []) as readonly Faculty[],
    facultiesLoading: faculties.isFetching,
    departments: (departments.data ?? []) as readonly Department[],
    departmentsLoading: departments.isFetching,
    changeFaculty: setFaculty,
    changeFacultySearch: setFacultySearch,
    changeSearch: setSearch,
  };
}
