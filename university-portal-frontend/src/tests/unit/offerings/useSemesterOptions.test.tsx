import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { semester, year } from '../calendar/fixtures';

// The container builds the real HTTP stack, so it is replaced; the hook only needs `listYears`.
vi.mock('@/features/calendar/calendar.container', () => ({
  calendarContainer: {
    listYears: {
      execute: vi.fn(async () => ({
        page: 1, limit: 100, total: 2, totalPages: 1,
        items: [
          year({ id: 'old', name: '2025/2026', startDate: '2025-09-01', endDate: '2026-08-31', semesters: [semester({ id: 'o1', name: 'Semester 1' })] }),
          year({ id: 'new', name: '2026/2027', semesters: [semester({ id: 'n1', name: 'Semester 1' }), semester({ id: 'n2', sequence: 2, name: 'Semester 2' })] }),
        ],
      })),
    },
  },
}));

import { useSemesterOptions } from '@/features/calendar/presentation/hooks/useCalendar';

const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>;

describe('useSemesterOptions', () => {
  it('lists semesters newest academic year first, keeping each year in semester order', async () => {
    const { result } = renderHook(() => useSemesterOptions(), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.options.map((o) => [o.yearName, o.id])).toEqual([['2026/2027', 'n1'], ['2026/2027', 'n2'], ['2025/2026', 'o1']]);
  });
});
