import { describe, expect, it, vi } from 'vitest';
import { createCreateFeeStructureUseCase, createListFeeStructuresUseCase } from '@/features/finance/fee-structures/application/use-cases/manageFeeStructures';
import type { FeeStructureRepository } from '@/features/finance/fee-structures/domain/repositories/FeeStructureRepository';
import { totalOf, validateFeeStructure } from '@/features/finance/fee-structures/domain/value-objects/feeStructureRules';
import { AppError } from '@/shared/domain/errors/AppError';

const fakeRepo = (): FeeStructureRepository => ({
  list: vi.fn(async () => ({ items: [], page: 1, limit: 10, total: 0, totalPages: 1 })),
  create: vi.fn(async () => ({
    id: 'f1', programmeId: 'p', programmeName: 'P', semesterId: 's', semesterLabel: 'S', category: 'SELF_SPONSORED',
    campusId: null, campusName: null, items: [],
  })),
});

const valid = {
  programmeId: 'p1', semesterId: 's1', category: 'SELF_SPONSORED', campusId: '',
  items: [{ name: ' Tuition ', amount: '40000' }, { name: 'Exam', amount: '1500.50' }],
};

describe('validateFeeStructure', () => {
  it('parses amounts to minor units and totals them exactly', () => {
    const result = validateFeeStructure(valid);
    expect(result.issues).toEqual({});
    expect(result.items).toEqual([{ name: 'Tuition', amountMinor: 4000000 }, { name: 'Exam', amountMinor: 150050 }]);
    expect(totalOf(result.items)).toBe(4150050);
  });
  it('requires the dimensions and at least one item', () => {
    expect(validateFeeStructure({ programmeId: '', semesterId: '', category: '', items: [] }).issues).toEqual({
      programmeId: 'required', semesterId: 'required', category: 'required', items: 'required',
    });
  });
  it('flags blank, duplicate (case-insensitive) and over-long names', () => {
    const issues = validateFeeStructure({
      ...valid,
      items: [{ name: 'Tuition', amount: '1' }, { name: 'tuition', amount: '1' }, { name: ' ', amount: '1' }, { name: 'x'.repeat(81), amount: '1' }],
    }).issues;
    expect(issues).toEqual({ 'items.1.name': 'duplicate', 'items.2.name': 'required', 'items.3.name': 'too_long' });
  });
  it('flags missing, zero, negative and malformed amounts', () => {
    const issues = validateFeeStructure({
      ...valid,
      items: [{ name: 'A', amount: '' }, { name: 'B', amount: '0' }, { name: 'C', amount: '-5' }, { name: 'D', amount: '1,500' }, { name: 'E', amount: '1.234' }],
    }).issues;
    expect(issues).toEqual({
      'items.0.amount': 'required', 'items.1.amount': 'invalid', 'items.2.amount': 'invalid', 'items.3.amount': 'invalid', 'items.4.amount': 'invalid',
    });
  });
});

describe('createFeeStructure', () => {
  it('submits parsed items and omits an empty campus', async () => {
    const repo = fakeRepo();
    await createCreateFeeStructureUseCase(repo).execute(valid);
    expect(repo.create).toHaveBeenCalledWith({
      programmeId: 'p1', semesterId: 's1', category: 'SELF_SPONSORED',
      items: [{ name: 'Tuition', amountMinor: 4000000 }, { name: 'Exam', amountMinor: 150050 }],
    });
    await createCreateFeeStructureUseCase(repo).execute({ ...valid, campusId: 'c1' });
    expect(repo.create).toHaveBeenLastCalledWith(expect.objectContaining({ campusId: 'c1' }));
  });
  it('reports row-level field errors and never calls the API', async () => {
    const repo = fakeRepo();
    await expect(createCreateFeeStructureUseCase(repo).execute({ ...valid, items: [{ name: '', amount: 'x' }] })).rejects.toMatchObject({
      kind: 'validation',
      fieldErrors: expect.arrayContaining([{ field: 'items.0.name', messages: ['required'] }, { field: 'items.0.amount', messages: ['invalid'] }]),
    });
    expect(repo.create).not.toHaveBeenCalled();
  });
});

describe('listFeeStructures', () => {
  it('drops blank filters', async () => {
    const repo = fakeRepo();
    await createListFeeStructuresUseCase(repo).execute({ page: 1, semesterId: '', category: 'OTHER' });
    expect(repo.list).toHaveBeenCalledWith({ page: 1, category: 'OTHER' });
  });
});

describe('AppError type guard sanity', () => {
  it('rejections are AppErrors', async () => {
    const repo = fakeRepo();
    await expect(createCreateFeeStructureUseCase(repo).execute({ ...valid, items: [] })).rejects.toBeInstanceOf(AppError);
  });
});
