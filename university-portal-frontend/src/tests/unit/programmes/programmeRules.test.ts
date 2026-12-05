import { describe, expect, it, vi } from 'vitest';
import { createCreateProgrammeUseCase } from '@/features/academic-structure/programmes/application/use-cases/createProgramme';
import { createListProgrammesUseCase } from '@/features/academic-structure/programmes/application/use-cases/listProgrammes';
import { createUpdateProgrammeUseCase } from '@/features/academic-structure/programmes/application/use-cases/updateProgramme';
import type { Programme } from '@/features/academic-structure/programmes/domain/entities/Programme';
import type { ProgrammeRepository } from '@/features/academic-structure/programmes/domain/repositories/ProgrammeRepository';
import { AWARD_TYPES, isAwardType, isValidDuration } from '@/features/academic-structure/programmes/domain/value-objects/programmeRules';
import { createProgrammesApi } from '@/features/academic-structure/programmes/infrastructure/api/programmesApi';
import { awardLabels } from '@/features/academic-structure/programmes/presentation/content/programmeContent';
import { createProgrammeFormSchema, editProgrammeFormSchema } from '@/features/academic-structure/programmes/presentation/forms/programmeFormSchema';
import type { HttpClient } from '@/shared/application/ports/HttpClient';
import { AppError } from '@/shared/domain/errors/AppError';

const programme: Programme = { id: 'p1', departmentId: 'd1', code: 'BSC-CS', name: 'BSc CS', awardType: 'BACHELORS', durationYears: 4, currentCurriculumVersion: 1, isActive: true };

function fakeRepo(): ProgrammeRepository {
  return {
    list: vi.fn(async () => ({ items: [programme], page: 1, limit: 10, total: 1, totalPages: 1 })),
    get: vi.fn(async () => programme),
    create: vi.fn(async () => programme),
    update: vi.fn(async () => programme),
  };
}
const valid = { departmentId: 'd1', code: ' bsc-cs ', name: ' BSc CS ', awardType: 'BACHELORS' as const, durationYears: 4 };

describe('programme rules', () => {
  it('knows every award type and has a label for each', () => {
    expect(AWARD_TYPES.every((a) => isAwardType(a) && awardLabels[a].length > 0)).toBe(true);
    expect(isAwardType('PHD')).toBe(false);
  });
  it('accepts whole years 1 to 8 only', () => {
    expect([0, 1, 8, 9, 2.5].map(isValidDuration)).toEqual([false, true, true, false, false]);
  });
});

describe('createProgramme', () => {
  it('normalises code and name', async () => {
    const repo = fakeRepo();
    await createCreateProgrammeUseCase(repo).execute(valid);
    expect(repo.create).toHaveBeenCalledWith({ ...valid, code: 'BSC-CS', name: 'BSc CS' });
  });
  it.each([
    ['no department', { departmentId: '' }],
    ['bad code', { code: '-' }],
    ['duration 9', { durationYears: 9 }],
    ['unknown award', { awardType: 'PHD' as never }],
  ])('rejects %s without calling the API', async (_label, override) => {
    const repo = fakeRepo();
    await expect(createCreateProgrammeUseCase(repo).execute({ ...valid, ...override })).rejects.toBeInstanceOf(AppError);
    expect(repo.create).not.toHaveBeenCalled();
  });
});

describe('listProgrammes and updateProgramme', () => {
  it('keeps award filter, drops blank search and department', async () => {
    const repo = fakeRepo();
    await createListProgrammesUseCase(repo).execute({ search: ' ', departmentId: '', awardType: 'MASTERS' });
    expect(repo.list).toHaveBeenCalledWith({ awardType: 'MASTERS' });
  });
  it('sends only name, duration and isActive and rejects a bad duration', async () => {
    const repo = fakeRepo();
    const useCase = createUpdateProgrammeUseCase(repo);
    await useCase.execute({ id: 'p1', changes: { name: ' X ', durationYears: 3 } });
    expect(repo.update).toHaveBeenCalledWith('p1', { name: 'X', durationYears: 3 });
    await expect(useCase.execute({ id: 'p1', changes: { durationYears: 12 } })).rejects.toBeInstanceOf(AppError);
  });
});

describe('programmesApi', () => {
  it('uses the right endpoints', async () => {
    const http = { get: vi.fn(async () => ({})), post: vi.fn(async () => ({})), patch: vi.fn(async () => ({})) } as unknown as HttpClient;
    const api = createProgrammesApi(http);
    await api.list({ departmentId: 'd1', awardType: 'DIPLOMA' });
    await api.get('p1');
    await api.create({ ...valid, code: 'BSC-CS' });
    await api.update('p1', { isActive: false });
    expect(http.get).toHaveBeenCalledWith('/programmes', { query: { departmentId: 'd1', awardType: 'DIPLOMA' } });
    expect(http.get).toHaveBeenCalledWith('/programmes/p1');
    expect(http.post).toHaveBeenCalledWith('/programmes', expect.objectContaining({ code: 'BSC-CS' }), { idempotent: true });
    expect(http.patch).toHaveBeenCalledWith('/programmes/p1', { isActive: false });
  });
});

describe('programme form schemas', () => {
  const base = { departmentId: 'd1', code: 'bsc', name: 'n', awardType: 'BACHELORS', durationYears: '4' };
  it('accepts valid create values', () => {
    expect(createProgrammeFormSchema.safeParse(base).success).toBe(true);
  });
  it('rejects empty award, empty or fractional duration and missing department', () => {
    expect(createProgrammeFormSchema.safeParse({ ...base, awardType: '' }).success).toBe(false);
    expect(createProgrammeFormSchema.safeParse({ ...base, durationYears: '' }).success).toBe(false);
    expect(createProgrammeFormSchema.safeParse({ ...base, durationYears: '2.5' }).success).toBe(false);
    expect(createProgrammeFormSchema.safeParse({ ...base, departmentId: '' }).success).toBe(false);
  });
  it('edit only validates name and duration', () => {
    expect(editProgrammeFormSchema.safeParse({ ...base, departmentId: '', awardType: '', code: 'x_y' }).success).toBe(true);
    expect(editProgrammeFormSchema.safeParse({ ...base, durationYears: '0' }).success).toBe(false);
  });
});
