import { useState } from 'react';
import { usePermission } from '@/features/identity';
import { Permissions } from '@/shared/domain/types/access';
import { describeAppError, type ErrorView } from '@/shared/presentation/content/describeAppError';
import { useDebouncedValue } from '@/shared/presentation/hooks/useDebouncedValue';
import {
  ADMISSION_CATEGORIES,
  STUDENT_STATUSES,
  type AdmissionCategory,
  type Student,
  type StudentStatus,
} from '../../../domain/entities/Student';
import { useStudentList } from '../../hooks/useStudents';

const PAGE_SIZE = 20;
const SEARCH_DEBOUNCE_MS = 300;

type ModalState =
  | { readonly mode: 'closed' }
  | { readonly mode: 'admit' }
  | { readonly mode: 'contact'; readonly student: Student }
  | { readonly mode: 'status'; readonly student: Student };

const isStatus = (value: string): value is StudentStatus => (STUDENT_STATUSES as readonly string[]).includes(value);
const isCategory = (value: string): value is AdmissionCategory => (ADMISSION_CATEGORIES as readonly string[]).includes(value);

/** All state and behaviour for StudentListPage. */
export function useStudentListPage() {
  const canManage = usePermission(Permissions.STUDENT_MANAGE);
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [status, setStatus] = useState<StudentStatus | ''>('');
  const [category, setCategory] = useState<AdmissionCategory | ''>('');
  const [modal, setModal] = useState<ModalState>({ mode: 'closed' });
  const search = useDebouncedValue(searchInput, SEARCH_DEBOUNCE_MS);

  const list = useStudentList({ page, limit: PAGE_SIZE, search, ...(status ? { status } : {}), ...(category ? { category } : {}) });
  const error: ErrorView | null = list.error ? describeAppError(list.error) : null;

  return {
    canManage,
    rows: list.data?.items ?? [],
    paging: { page: list.data?.page ?? page, totalPages: list.data?.totalPages ?? 1, total: list.data?.total ?? 0 },
    isLoading: list.isPending,
    error,
    searchInput,
    status,
    category,
    statuses: STUDENT_STATUSES,
    categories: ADMISSION_CATEGORIES,
    modal,
    changePage: setPage,
    changeSearch: (value: string): void => { setSearchInput(value); setPage(1); },
    changeStatus: (value: string): void => { setStatus(isStatus(value) ? value : ''); setPage(1); },
    changeCategory: (value: string): void => { setCategory(isCategory(value) ? value : ''); setPage(1); },
    openAdmit: (): void => setModal({ mode: 'admit' }),
    openContact: (student: Student): void => setModal({ mode: 'contact', student }),
    openStatus: (student: Student): void => setModal({ mode: 'status', student }),
    closeModal: (): void => setModal({ mode: 'closed' }),
  };
}
