import { describe, expect, it, vi } from 'vitest';
import { createCreateUnitUseCase } from '@/features/academic-structure/units/application/use-cases/createUnit';
import { createListUnitsUseCase } from '@/features/academic-structure/units/application/use-cases/listUnits';
import { createUpdateUnitUseCase } from '@/features/academic-structure/units/application/use-cases/updateUnit';
import type { Unit } from '@/features/academic-structure/units/domain/entities/Unit';
import type { UnitRepository } from '@/features/academic-structure/units/domain/repositories/UnitRepository';
import { isValidCreditPoints } from '@/features/academic-structure/units/domain/value-objects/unitRules';
import { createUnitsApi } from '@/features/academic-structure/units/infrastructure/api/unitsApi';
import { createUnitFormSchema, editUnitFormSchema } from '@/features/academic-structure/units/presentation/forms/unitFormSchema';
import type { HttpClient } from '@/shared/application/ports/HttpClient';
import { AppError } from '@/shared/domain/errors/AppError';

const unit: Unit = { id: 'u1', code: 'BIT-2101', name: 'Databases', creditPoints: 3, isActive: true };

function fakeRepo(): UnitRepository {
  return {
    list: vi.fn(async () => ({ items: [unit], page: 1, limit: 10, total: 1, totalPages: 1 })),
    get: vi.fn(async () => unit),
    create: vi.fn(async () => unit),
    update: vi.fn(async () => unit),
  };
}

describe('unit rules', () => {
  it('accepts whole credit points from 1 to 100 only', () => {
    expect([0, 1, 100, 101, 1.5].map(isValidCreditPoints)).toEqual([false, true, true, false, false]);
  });
});

describe('createUnit', () => {
  it('normalises the code and trims the name', async () => {
    const repo = fakeRepo();
    await createCreateUnitUseCase(repo).execute({ code: ' bit-2101 ', name: ' Databases ', creditPoints: 3 });
    expect(repo.create).toHaveBeenCalledWith({ code: 'BIT-2101', name: 'Databases', creditPoints: 3 });
  });
  it.each([
    ['a space in the code', { code: 'BIT 2101' }],
    ['0 credit points', { creditPoints: 0 }],
    ['101 credit points', { creditPoints: 101 }],
  ])('rejects %s without calling the API', async (_label, override) => {
    const repo = fakeRepo();
    await expect(createCreateUnitUseCase(repo).execute({ code: 'BIT-1', name: 'n', creditPoints: 3, ...override })).rejects.toBeInstanceOf(AppError);
    expect(repo.create).not.toHaveBeenCalled();
  });
});

describe('listUnits and updateUnit', () => {
  it('drops a blank search and keeps the status filter', async () => {
    const repo = fakeRepo();
    await createListUnitsUseCase(repo).execute({ search: '  ', isActive: false });
    expect(repo.list).toHaveBeenCalledWith({ isActive: false });
  });
  it('sends only provided changes and rejects bad credit points', async () => {
    const repo = fakeRepo();
    const useCase = createUpdateUnitUseCase(repo);
    await useCase.execute({ id: 'u1', changes: { name: ' X ', creditPoints: 4 } });
    expect(repo.update).toHaveBeenCalledWith('u1', { name: 'X', creditPoints: 4 });
    await expect(useCase.execute({ id: 'u1', changes: { creditPoints: 0 } })).rejects.toBeInstanceOf(AppError);
  });
});

describe('unitsApi', () => {
  it('uses the right endpoints', async () => {
    const http = { get: vi.fn(async () => ({})), post: vi.fn(async () => ({})), patch: vi.fn(async () => ({})) } as unknown as HttpClient;
    const api = createUnitsApi(http);
    await api.list({ search: 'db' });
    await api.get('u1');
    await api.create({ code: 'BIT-1', name: 'n', creditPoints: 3 });
    await api.update('u1', { isActive: false });
    expect(http.get).toHaveBeenCalledWith('/units', { query: { search: 'db' } });
    expect(http.get).toHaveBeenCalledWith('/units/u1');
    expect(http.post).toHaveBeenCalledWith('/units', { code: 'BIT-1', name: 'n', creditPoints: 3 }, { idempotent: true });
    expect(http.patch).toHaveBeenCalledWith('/units/u1', { isActive: false });
  });
});

describe('unit form schemas', () => {
  const base = { code: 'bit-2101', name: 'Databases', creditPoints: '3' };
  it('accepts valid values and rejects a spaced code', () => {
    expect(createUnitFormSchema.safeParse(base).success).toBe(true);
    expect(createUnitFormSchema.safeParse({ ...base, code: 'BIT 2101' }).success).toBe(false);
  });
  it('rejects empty, zero or fractional credit points', () => {
    for (const value of ['', '0', '2.5', '101']) {
      expect(createUnitFormSchema.safeParse({ ...base, creditPoints: value }).success).toBe(false);
    }
  });
  it('does not re-check the read-only code on edit', () => {
    expect(editUnitFormSchema.safeParse({ ...base, code: 'legacy code' }).success).toBe(true);
  });
});
