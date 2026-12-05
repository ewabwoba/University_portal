import { describe, expect, it, vi } from 'vitest';
import type { EditContext } from '@/features/academic-structure/curriculum/application/dto/EditContext';
import { createAddEntryUseCase } from '@/features/academic-structure/curriculum/application/use-cases/addEntry';
import { createRemoveEntryUseCase } from '@/features/academic-structure/curriculum/application/use-cases/removeEntry';
import { createSetPrerequisitesUseCase } from '@/features/academic-structure/curriculum/application/use-cases/setPrerequisites';
import { createUpdateEntryUseCase } from '@/features/academic-structure/curriculum/application/use-cases/updateEntry';
import type { CurriculumRepository } from '@/features/academic-structure/curriculum/domain/repositories/CurriculumRepository';
import { AppError } from '@/shared/domain/errors/AppError';
import { entry } from './fixtures';

const repo = (): CurriculumRepository => ({
  view: vi.fn(), addEntry: vi.fn(async () => undefined), updateEntry: vi.fn(async () => undefined),
  removeEntry: vi.fn(async () => undefined), setPrerequisites: vi.fn(async () => undefined),
});
const live: EditContext = { programmeDurationYears: 4, currentVersion: 2, curriculumVersion: 2 };
const locked: EditContext = { ...live, curriculumVersion: 1 };

describe('addEntry', () => {
  const input = { programmeId: 'p', context: live, unitId: 'u1', studyYear: 2, recommendedSemester: 1, isCompulsory: true };
  it('sends the unit with the version being edited', async () => {
    const r = repo();
    await createAddEntryUseCase(r).execute(input);
    expect(r.addEntry).toHaveBeenCalledWith('p', { unitId: 'u1', studyYear: 2, recommendedSemester: 1, isCompulsory: true, curriculumVersion: 2 });
  });
  it.each([
    ['a locked version', { context: locked }],
    ['no unit', { unitId: '' }],
    ['a year beyond the programme', { studyYear: 5 }],
    ['semester 7', { recommendedSemester: 7 }],
  ])('rejects %s without calling the API', async (_l, override) => {
    const r = repo();
    await expect(createAddEntryUseCase(r).execute({ ...input, ...override })).rejects.toBeInstanceOf(AppError);
    expect(r.addEntry).not.toHaveBeenCalled();
  });
  it('reports a locked version with the backend error code', async () => {
    await expect(createAddEntryUseCase(repo()).execute({ ...input, context: locked })).rejects.toMatchObject({ code: 'CURRICULUM_VERSION_INVALID' });
  });
});

describe('updateEntry and removeEntry', () => {
  it('validates changed placement only', async () => {
    const r = repo();
    await createUpdateEntryUseCase(r).execute({ entryId: 'e', context: live, changes: { isCompulsory: false } });
    expect(r.updateEntry).toHaveBeenCalledWith('e', { isCompulsory: false });
    await expect(createUpdateEntryUseCase(r).execute({ entryId: 'e', context: live, changes: { studyYear: 9 } })).rejects.toBeInstanceOf(AppError);
  });
  it('refuses writes to a locked version', async () => {
    const r = repo();
    await expect(createRemoveEntryUseCase(r).execute({ entryId: 'e', context: locked })).rejects.toBeInstanceOf(AppError);
    await expect(createUpdateEntryUseCase(r).execute({ entryId: 'e', context: locked, changes: {} })).rejects.toBeInstanceOf(AppError);
    expect(r.removeEntry).not.toHaveBeenCalled();
  });
});

describe('setPrerequisites', () => {
  const entries = [entry('a'), entry('b', { prerequisiteIds: ['a'] })];
  const call = (r: CurriculumRepository, entryId: string, prerequisiteIds: string[], context = live) =>
    createSetPrerequisitesUseCase(r).execute({ entryId, context, entries, prerequisiteIds });
  it('de-duplicates and sends valid prerequisites', async () => {
    const r = repo();
    await call(r, 'b', ['a', 'a']);
    expect(r.setPrerequisites).toHaveBeenCalledWith('b', ['a']);
  });
  it('rejects a loop as PREREQUISITE_CYCLE (conflict)', async () => {
    await expect(call(repo(), 'a', ['b'])).rejects.toMatchObject({ code: 'PREREQUISITE_CYCLE', kind: 'conflict' });
  });
  it('rejects self, unknown ids and too many as PREREQUISITE_INVALID', async () => {
    for (const ids of [['b'], ['zzz'], Array.from({ length: 31 }, (_, i) => `x${i}`)]) {
      await expect(call(repo(), 'b', ids)).rejects.toMatchObject({ code: 'PREREQUISITE_INVALID' });
    }
  });
  it('rejects a locked version', async () => {
    await expect(call(repo(), 'b', ['a'], locked)).rejects.toMatchObject({ code: 'CURRICULUM_VERSION_INVALID' });
  });
});
