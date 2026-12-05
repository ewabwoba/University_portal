import { describe, expect, it, vi } from 'vitest';
import { createCurriculumApi } from '@/features/academic-structure/curriculum/infrastructure/api/curriculumApi';
import { toCurriculum } from '@/features/academic-structure/curriculum/infrastructure/mappers/curriculumMapper';
import { describeCurriculumError } from '@/features/academic-structure/curriculum/presentation/content/describeCurriculumError';
import { buildEntryFormSchema } from '@/features/academic-structure/curriculum/presentation/forms/entryFormSchema';
import type { HttpClient } from '@/shared/application/ports/HttpClient';
import { AppError } from '@/shared/domain/errors/AppError';

describe('curriculumApi', () => {
  it('uses the right endpoints, methods and idempotency', async () => {
    const http = { get: vi.fn(async () => ({})), post: vi.fn(async () => ({})), patch: vi.fn(async () => ({})), put: vi.fn(async () => ({})), delete: vi.fn(async () => undefined) } as unknown as HttpClient;
    const api = createCurriculumApi(http);
    await api.view('p1', 2);
    await api.addEntry('p1', { unitId: 'u', studyYear: 1, recommendedSemester: 1, isCompulsory: true, curriculumVersion: 2 });
    await api.updateEntry('e1', { isCompulsory: false });
    await api.removeEntry('e1');
    await api.setPrerequisites('e1', ['e2']);
    expect(http.get).toHaveBeenCalledWith('/programmes/p1/curriculum', { query: { version: 2 } });
    expect(http.post).toHaveBeenCalledWith('/programmes/p1/curriculum', expect.objectContaining({ unitId: 'u' }), { idempotent: true });
    expect(http.patch).toHaveBeenCalledWith('/curriculum-entries/e1', { isCompulsory: false });
    expect(http.delete).toHaveBeenCalledWith('/curriculum-entries/e1');
    expect(http.put).toHaveBeenCalledWith('/curriculum-entries/e1/prerequisites', { prerequisiteIds: ['e2'] });
  });
});

describe('curriculumMapper', () => {
  it('maps the view and keeps prerequisite entry ids', () => {
    const result = toCurriculum({
      programmeId: 'p', curriculumVersion: 1,
      entries: [{ id: 'e', programmeId: 'p', curriculumVersion: 1, unitId: 'u', unitCode: 'A1', unitName: 'A', creditPoints: 3, studyYear: 1, recommendedSemester: 2, isCompulsory: true, prerequisiteIds: ['x'] }],
    });
    expect(result.entries[0]).toMatchObject({ unitCode: 'A1', prerequisiteIds: ['x'] });
  });
});

describe('describeCurriculumError', () => {
  it('explains known backend codes in plain language', () => {
    const view = describeCurriculumError(new AppError({ kind: 'conflict', code: 'PREREQUISITE_CYCLE', message: 'x' }));
    expect(view.message).toMatch(/loop/);
    expect(describeCurriculumError(new AppError({ kind: 'conflict', code: 'ENTRY_EXISTS', message: 'x' })).message).toMatch(/already/);
  });
  it('falls back to the generic message for unknown codes', () => {
    expect(describeCurriculumError(new AppError({ kind: 'forbidden', code: 'NOPE', message: 'x' })).message).toMatch(/permission/);
  });
});

describe('entry form schema', () => {
  const values = { unitId: 'u1', studyYear: '2', recommendedSemester: '1', isCompulsory: true };
  it('requires a unit on create but not on edit', () => {
    expect(buildEntryFormSchema('create', 4).safeParse({ ...values, unitId: '' }).success).toBe(false);
    expect(buildEntryFormSchema('edit', 4).safeParse({ ...values, unitId: '' }).success).toBe(true);
  });
  it('limits the year to the programme length', () => {
    expect(buildEntryFormSchema('create', 3).safeParse({ ...values, studyYear: '4' }).success).toBe(false);
    expect(buildEntryFormSchema('create', 4).safeParse({ ...values, studyYear: '4' }).success).toBe(true);
  });
});
