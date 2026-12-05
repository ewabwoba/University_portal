import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useCatalogListState } from '@/features/academic-structure/shared/presentation/hooks/useCatalogListState';
import { isActiveFor } from '@/shared/presentation/content/statusFilter';

describe('useCatalogListState', () => {
  it('returns to page 1 when search or status changes', () => {
    const { result } = renderHook(() => useCatalogListState<{ id: string }>());
    act(() => result.current.changePage(4));
    act(() => result.current.changeSearch('sci'));
    expect(result.current.page).toBe(1);
    act(() => result.current.changePage(3));
    act(() => result.current.changeStatus('inactive'));
    expect(result.current.page).toBe(1);
    expect(result.current.isActive).toBe(false);
  });

  it('moves through create, edit and closed modal states', () => {
    const { result } = renderHook(() => useCatalogListState<{ id: string }>());
    act(() => result.current.openCreate());
    expect(result.current.modal.mode).toBe('create');
    act(() => result.current.openEdit({ id: 'x' }));
    expect(result.current.modal).toEqual({ mode: 'edit', entity: { id: 'x' } });
    act(() => result.current.closeModal());
    expect(result.current.modal.mode).toBe('closed');
  });
});

describe('isActiveFor', () => {
  it('maps the filter to the backend value', () => {
    expect([isActiveFor('all'), isActiveFor('active'), isActiveFor('inactive')]).toEqual([undefined, true, false]);
  });
});
