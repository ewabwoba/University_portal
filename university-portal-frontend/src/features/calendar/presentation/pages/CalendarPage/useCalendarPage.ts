import { useState } from 'react';
import { usePermission } from '@/features/identity';
import { Permissions } from '@/shared/domain/types/access';
import { describeAppError, type ErrorView } from '@/shared/presentation/content/describeAppError';
import type { AcademicYear, Semester } from '../../../domain/entities/AcademicYear';
import { useAcademicYears, useCurrentSemester } from '../../hooks/useCalendar';

const PAGE_SIZE = 5;

export type CalendarModal =
  | { readonly mode: 'closed' }
  | { readonly mode: 'year'; readonly year: AcademicYear | null }
  | { readonly mode: 'semester'; readonly year: AcademicYear; readonly semester: Semester | null };

/** All state and behaviour for CalendarPage. */
export function useCalendarPage() {
  const canManage = usePermission(Permissions.CALENDAR_MANAGE);
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState<CalendarModal>({ mode: 'closed' });
  const [now] = useState(() => new Date());
  const years = useAcademicYears({ page, limit: PAGE_SIZE });
  const current = useCurrentSemester();
  const failure = years.error ?? current.error;
  const error: ErrorView | null = failure ? describeAppError(failure) : null;

  return {
    canManage,
    now,
    years: years.data?.items ?? [],
    paging: { page: years.data?.page ?? page, totalPages: years.data?.totalPages ?? 1, total: years.data?.total ?? 0 },
    isLoading: years.isPending,
    currentSemester: current.data ?? null,
    error,
    modal,
    changePage: setPage,
    openAddYear: () => setModal({ mode: 'year', year: null }),
    openEditYear: (year: AcademicYear) => setModal({ mode: 'year', year }),
    openAddSemester: (year: AcademicYear) => setModal({ mode: 'semester', year, semester: null }),
    openEditSemester: (year: AcademicYear, semester: Semester) => setModal({ mode: 'semester', year, semester }),
    closeModal: () => setModal({ mode: 'closed' }),
  };
}
