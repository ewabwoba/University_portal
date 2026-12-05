import { describe, expect, it, vi } from 'vitest';
import { createCampusesApi } from '@/features/academic-structure/campuses/infrastructure/api/campusesApi';
import { toCampus } from '@/features/academic-structure/campuses/infrastructure/mappers/campusMapper';
import { createCampusFormSchema, editCampusFormSchema } from '@/features/academic-structure/campuses/presentation/forms/campusFormSchema';
import type { HttpClient } from '@/shared/application/ports/HttpClient';

function fakeHttp(): HttpClient {
  return { get: vi.fn(async () => ({})), post: vi.fn(async () => ({})), put: vi.fn(), patch: vi.fn(async () => ({})), delete: vi.fn() } as unknown as HttpClient;
}

describe('campusesApi', () => {
  it('lists with query filters', async () => {
    const http = fakeHttp();
    await createCampusesApi(http).list({ page: 2, search: 'x' });
    expect(http.get).toHaveBeenCalledWith('/campuses', { query: { page: 2, search: 'x' } });
  });
  it('creates with an idempotency key', async () => {
    const http = fakeHttp();
    await createCampusesApi(http).create({ code: 'MAIN', name: 'Main' });
    expect(http.post).toHaveBeenCalledWith('/campuses', { code: 'MAIN', name: 'Main' }, { idempotent: true });
  });
  it('patches by id', async () => {
    const http = fakeHttp();
    await createCampusesApi(http).update('abc', { isActive: false });
    expect(http.patch).toHaveBeenCalledWith('/campuses/abc', { isActive: false });
  });
});

describe('campusMapper', () => {
  it('keeps a null location as null', () => {
    expect(toCampus({ id: '1', code: 'A1', name: 'n', location: null, isActive: true }).location).toBeNull();
  });
});

describe('campus form schemas', () => {
  const base = { name: 'Main', location: '' };
  it('accepts a lowercase code because it is normalised on submit', () => {
    expect(createCampusFormSchema.safeParse({ ...base, code: 'main' }).success).toBe(true);
  });
  it('rejects a bad code and a blank name on create', () => {
    expect(createCampusFormSchema.safeParse({ ...base, code: '-' }).success).toBe(false);
    expect(createCampusFormSchema.safeParse({ code: 'MAIN', name: ' ', location: '' }).success).toBe(false);
  });
  it('does not re-check the read-only code on edit', () => {
    expect(editCampusFormSchema.safeParse({ ...base, code: 'legacy_code' }).success).toBe(true);
  });
});
