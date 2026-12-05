import { describe, expect, it, vi } from 'vitest';
import { createLookupClearanceUseCase } from '@/features/finance/clearance/application/use-cases/lookupClearance';
import type { ClearanceRepository } from '@/features/finance/clearance/domain/repositories/ClearanceRepository';
import { percentPaid } from '@/features/finance/clearance/domain/value-objects/clearanceRules';
import { toClearanceResult } from '@/features/finance/clearance/infrastructure/mappers/clearanceMapper';

describe('percentPaid', () => {
  it('rounds down to a whole percent and caps at 100', () => {
    expect(percentPaid({ billedMinor: 300, paidMinor: 100 })).toBe(33);
    expect(percentPaid({ billedMinor: 100, paidMinor: 250 })).toBe(100);
    expect(percentPaid({ billedMinor: 100, paidMinor: 0 })).toBe(0);
  });
  it('treats an unbilled student as fully paid', () => {
    expect(percentPaid({ billedMinor: 0, paidMinor: 0 })).toBe(100);
  });
});

describe('lookupClearance', () => {
  const result = { registrationNumber: 'R1', studentName: 'A B', semesterLabel: 'S1', cleared: true, billedMinor: 1, paidMinor: 1, decidedAt: null, rule: null };
  const fakeRepo = (): ClearanceRepository => ({ lookup: vi.fn(async () => result) });

  it('requires both inputs and does not call the API', async () => {
    const repo = fakeRepo();
    await expect(createLookupClearanceUseCase(repo).execute({ registrationNumber: ' ', semesterId: '' })).rejects.toMatchObject({
      fieldErrors: [{ field: 'registrationNumber', messages: ['required'] }, { field: 'semesterId', messages: ['required'] }],
    });
    expect(repo.lookup).not.toHaveBeenCalled();
  });
  it('trims the registration number', async () => {
    const repo = fakeRepo();
    await createLookupClearanceUseCase(repo).execute({ registrationNumber: ' R1 ', semesterId: 's1' });
    expect(repo.lookup).toHaveBeenCalledWith({ registrationNumber: 'R1', semesterId: 's1' });
  });
});

describe('toClearanceResult', () => {
  it('defaults optional fields to null', () => {
    const mapped = toClearanceResult({ registrationNumber: 'R', studentName: 'N', semesterLabel: 'S', cleared: false, billedMinor: 1, paidMinor: 0 });
    expect(mapped).toMatchObject({ decidedAt: null, rule: null });
  });
});
