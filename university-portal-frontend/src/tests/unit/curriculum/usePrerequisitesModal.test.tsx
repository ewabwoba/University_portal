import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { usePrerequisitesModal } from '@/features/academic-structure/curriculum/presentation/components/PrerequisitesModal/usePrerequisitesModal';
import { entry } from './fixtures';

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>
);
const context = { programmeDurationYears: 4, currentVersion: 1, curriculumVersion: 1 };

describe('usePrerequisitesModal', () => {
  const a = entry('a');
  const b = entry('b', { prerequisiteIds: ['a'] });
  const c = entry('c');

  it('excludes the entry itself and pre-checks existing prerequisites', () => {
    const { result } = renderHook(() => usePrerequisitesModal(b, [a, b, c], context, () => undefined), { wrapper });
    expect(result.current.options.map((o) => [o.entry.id, o.checked])).toEqual([['a', true], ['c', false]]);
  });

  it('disables a choice that would create a loop', () => {
    const { result } = renderHook(() => usePrerequisitesModal(a, [a, b, c], context, () => undefined), { wrapper });
    const byId = Object.fromEntries(result.current.options.map((o) => [o.entry.id, o.wouldLoop]));
    expect(byId).toEqual({ b: true, c: false });
  });

  it('re-evaluates loops as choices are toggled', () => {
    const { result } = renderHook(() => usePrerequisitesModal(a, [a, b, c], context, () => undefined), { wrapper });
    act(() => result.current.toggle('c'));
    expect(result.current.options.find((o) => o.entry.id === 'c')!.checked).toBe(true);
  });
});
