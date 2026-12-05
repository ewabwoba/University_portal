import { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { AddSemesterInput } from '../../application/use-cases/addSemester';
import type { ListYearsInput } from '../../application/use-cases/listAcademicYears';
import type { UpdateSemesterInput } from '../../application/use-cases/updateSemester';
import type { UpdateYearInput } from '../../application/use-cases/updateAcademicYear';
import { calendarContainer } from '../../calendar.container';
import type { NewAcademicYear } from '../../domain/repositories/CalendarRepository';

export const calendarKeys = {
  all: ['calendar'] as const,
  years: (query: ListYearsInput) => ['calendar', 'years', query] as const,
  current: ['calendar', 'current'] as const,
};

export function useAcademicYears(query: ListYearsInput) {
  return useQuery({
    queryKey: calendarKeys.years(query),
    queryFn: () => calendarContainer.listYears.execute(query),
    placeholderData: (previous) => previous,
  });
}

export function useCurrentSemester() {
  return useQuery({ queryKey: calendarKeys.current, queryFn: () => calendarContainer.currentSemester.execute() });
}

/** Any calendar change can alter the current semester or the year list, so refresh everything under 'calendar'. */
function useCalendarMutation<TInput>(run: (input: TInput) => Promise<unknown>) {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: run, onSuccess: () => queryClient.invalidateQueries({ queryKey: calendarKeys.all }) });
}

export const useCreateYear = () => useCalendarMutation((input: NewAcademicYear) => calendarContainer.createYear.execute(input));
export const useUpdateYear = () => useCalendarMutation((input: UpdateYearInput) => calendarContainer.updateYear.execute(input));
export const useAddSemester = () => useCalendarMutation((input: AddSemesterInput) => calendarContainer.addSemester.execute(input));
export const useUpdateSemester = () => useCalendarMutation((input: UpdateSemesterInput) => calendarContainer.updateSemester.execute(input));

/** Backend PAGINATION_MAX_LIMIT: the number of academic years loaded for semester dropdowns. */
const SEMESTER_LOOKUP_YEARS = 100;

export interface SemesterOption {
  readonly id: string;
  readonly yearName: string;
  readonly name: string;
}

/** Every semester, newest academic year first, for dropdowns and filters. */
export function useSemesterOptions() {
  const query = useQuery({
    queryKey: ['calendar', 'semesterOptions'] as const,
    queryFn: async () => (await calendarContainer.listYears.execute({ limit: SEMESTER_LOOKUP_YEARS })).items,
  });
  const options = useMemo<SemesterOption[]>(
    () => [...(query.data ?? [])]
      .sort((a, b) => b.startDate.localeCompare(a.startDate))
      .flatMap((y) => y.semesters.map((s) => ({ id: s.id, yearName: y.name, name: s.name }))),
    [query.data],
  );
  return { options, isLoading: query.isPending, error: query.error };
}
