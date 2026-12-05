import { useState } from 'react';
import { useDebouncedValue } from '@/shared/presentation/hooks/useDebouncedValue';
import { useCampusOptions } from '../../../../campuses';
import type { Faculty } from '../../../domain/entities/Faculty';
import { useFacultyLookup } from '../../hooks/useFaculties';

const SEARCH_DEBOUNCE_MS = 300;

/** Logic for FacultyPicker: a campus narrows the faculty search. */
export function useFacultyPicker(onlyActive: boolean) {
  const [campusId, setCampusId] = useState('');
  const [search, setSearch] = useState('');
  const debounced = useDebouncedValue(search, SEARCH_DEBOUNCE_MS);
  const campuses = useCampusOptions();
  const lookup = useFacultyLookup({
    search: debounced.trim() || undefined,
    campusId: campusId || undefined,
    ...(onlyActive ? { isActive: true } : {}),
  });
  return {
    campuses: campuses.data ?? [],
    faculties: (lookup.data ?? []) as readonly Faculty[],
    isLoading: lookup.isFetching,
    campusId,
    changeCampus: setCampusId,
    changeSearch: setSearch,
  };
}
