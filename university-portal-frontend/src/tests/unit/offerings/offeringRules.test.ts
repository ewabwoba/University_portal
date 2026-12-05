import { describe, expect, it, vi } from 'vitest';
import { createCreateOfferingUseCase } from '@/features/offerings/application/use-cases/createOffering';
import { createListOfferingsUseCase } from '@/features/offerings/application/use-cases/listOfferings';
import { createUpdateOfferingUseCase } from '@/features/offerings/application/use-cases/updateOffering';
import type { OfferingRepository } from '@/features/offerings/domain/repositories/OfferingRepository';
import {
  canCancel, isCancelled, isOfferingStatus, isValidCapacity, isValidClassGroup, minimumCapacity, normalizeClassGroup,
} from '@/features/offerings/domain/value-objects/offeringRules';
import { createOfferingsApi } from '@/features/offerings/infrastructure/api/offeringsApi';
import { describeOfferingError } from '@/features/offerings/presentation/content/describeOfferingError';
import { offeringContent, translateOfferingMessage } from '@/features/offerings/presentation/content/offeringContent';
import { buildOfferingFormSchema } from '@/features/offerings/presentation/forms/offeringFormSchema';
import type { HttpClient } from '@/shared/application/ports/HttpClient';
import { AppError } from '@/shared/domain/errors/AppError';
import { offering } from './fixtures';

const repo = (): OfferingRepository => ({
  list: vi.fn(async () => ({ items: [], page: 1, limit: 10, total: 0, totalPages: 1 })),
  get: vi.fn(async () => offering()),
  create: vi.fn(async () => offering()),
  update: vi.fn(async () => offering()),
});

describe('offering rules', () => {
  it('accepts whole capacities from 1 to 5000 only', () => {
    expect([0, 1, 5000, 5001, 2.5].map(isValidCapacity)).toEqual([false, true, true, false, false]);
  });
  it('normalises class groups and accepts 1 to 10 letters or digits', () => {
    expect(normalizeClassGroup(' b2 ')).toBe('B2');
    expect(['A', 'B2', 'ABCDEFGHIJ', 'ABCDEFGHIJK', 'A-1', ''].map(isValidClassGroup)).toEqual([true, true, true, false, false, false]);
  });
  it('never lets capacity drop below enrolment and only allows cancelling empty offerings', () => {
    expect(minimumCapacity(offering({ enrolledCount: 40 }))).toBe(40);
    expect(minimumCapacity(offering({ enrolledCount: 0 }))).toBe(1);
    expect(canCancel(offering({ enrolledCount: 0 }))).toBe(true);
    expect(canCancel(offering({ enrolledCount: 1 }))).toBe(false);
    expect(canCancel(offering({ enrolledCount: 0, status: 'CANCELLED' }))).toBe(false);
    expect(isCancelled(offering({ status: 'CANCELLED' }))).toBe(true);
    expect(isOfferingStatus('OPEN') && !isOfferingStatus('PAUSED')).toBe(true);
  });
});

describe('createOffering', () => {
  const input = { unitId: 'u1', semesterId: 's1', classGroup: '', capacity: 100 };
  it('omits a blank class group so the backend defaults it to A', async () => {
    const r = repo();
    await createCreateOfferingUseCase(r).execute(input);
    expect(r.create).toHaveBeenCalledWith({ unitId: 'u1', semesterId: 's1', capacity: 100 });
  });
  it('normalises a provided class group', async () => {
    const r = repo();
    await createCreateOfferingUseCase(r).execute({ ...input, classGroup: ' b ' });
    expect(r.create).toHaveBeenCalledWith({ unitId: 'u1', semesterId: 's1', capacity: 100, classGroup: 'B' });
  });
  it.each([
    ['no unit', { unitId: '' }],
    ['no semester', { semesterId: '' }],
    ['a bad class group', { classGroup: 'A-1' }],
    ['capacity 0', { capacity: 0 }],
    ['capacity 5001', { capacity: 5001 }],
  ])('rejects %s without calling the API', async (_l, over) => {
    const r = repo();
    await expect(createCreateOfferingUseCase(r).execute({ ...input, ...over })).rejects.toBeInstanceOf(AppError);
    expect(r.create).not.toHaveBeenCalled();
  });
});

describe('listOfferings', () => {
  it('drops blank semester and unit filters and keeps status', async () => {
    const r = repo();
    await createListOfferingsUseCase(r).execute({ page: 1, semesterId: '', unitId: undefined, status: 'OPEN' });
    expect(r.list).toHaveBeenCalledWith({ page: 1, status: 'OPEN' });
  });
});

describe('updateOffering', () => {
  const run = (r: OfferingRepository, o = offering(), changes = {}) => createUpdateOfferingUseCase(r).execute({ offering: o, changes });
  it('does nothing and sends no request when nothing changed', async () => {
    const r = repo();
    const o = offering();
    expect(await run(r, o, { capacity: 100, status: 'OPEN' })).toBe(o);
    expect(r.update).not.toHaveBeenCalled();
  });
  it('sends only the fields that changed', async () => {
    const r = repo();
    await run(r, offering(), { capacity: 120, status: 'OPEN' });
    expect(r.update).toHaveBeenCalledWith('o1', { capacity: 120 });
    await run(r, offering(), { status: 'CLOSED' });
    expect(r.update).toHaveBeenLastCalledWith('o1', { status: 'CLOSED' });
  });
  it('rejects capacity below the enrolled count with the backend code', async () => {
    const r = repo();
    await expect(run(r, offering({ enrolledCount: 40 }), { capacity: 39 })).rejects.toMatchObject({ code: 'CAPACITY_BELOW_ENROLMENT' });
    await run(r, offering({ enrolledCount: 40 }), { capacity: 40 });
    expect(r.update).toHaveBeenCalledTimes(1);
  });
  it('rejects cancelling an offering that has students, but allows an empty one', async () => {
    const r = repo();
    await expect(run(r, offering({ enrolledCount: 3 }), { status: 'CANCELLED' })).rejects.toMatchObject({ code: 'OFFERING_HAS_ENROLMENTS' });
    await run(r, offering({ enrolledCount: 0 }), { status: 'CANCELLED' });
    expect(r.update).toHaveBeenCalledWith('o1', { status: 'CANCELLED' });
  });
  it('treats a cancelled offering as final', async () => {
    const r = repo();
    await expect(run(r, offering({ status: 'CANCELLED', enrolledCount: 0 }), { status: 'OPEN' })).rejects.toMatchObject({ code: 'OFFERING_CANCELLED' });
    expect(r.update).not.toHaveBeenCalled();
  });
});

describe('offeringsApi', () => {
  it('uses the right endpoints, query and idempotency', async () => {
    const http = { get: vi.fn(async () => ({})), post: vi.fn(async () => ({})), patch: vi.fn(async () => ({})) } as unknown as HttpClient;
    const api = createOfferingsApi(http);
    await api.list({ semesterId: 's1', status: 'OPEN', page: 2 });
    await api.get('o1');
    await api.create({ unitId: 'u', semesterId: 's', capacity: 5 });
    await api.update('o1', { capacity: 9 });
    expect(http.get).toHaveBeenCalledWith('/offerings', { query: { semesterId: 's1', status: 'OPEN', page: 2 } });
    expect(http.get).toHaveBeenCalledWith('/offerings/o1');
    expect(http.post).toHaveBeenCalledWith('/offerings', { unitId: 'u', semesterId: 's', capacity: 5 }, { idempotent: true });
    expect(http.patch).toHaveBeenCalledWith('/offerings/o1', { capacity: 9 });
  });
});

describe('offering form schema', () => {
  const values = { unitId: 'u1', semesterId: 's1', classGroup: '', capacity: '50', status: 'OPEN' };
  const issues = (mode: 'create' | 'edit', v: typeof values, o = null as ReturnType<typeof offering> | null) => {
    const r = buildOfferingFormSchema(mode, o).safeParse(v);
    return r.success ? [] : r.error.issues.map((i) => [String(i.path[0]), i.message]);
  };
  it('accepts valid create values, including a blank class group', () => {
    expect(issues('create', values)).toEqual([]);
  });
  it('requires unit, semester and a valid capacity and class group on create', () => {
    expect(issues('create', { ...values, unitId: '', semesterId: '' }).map(([f]) => f)).toEqual(['unitId', 'semesterId']);
    expect(issues('create', { ...values, classGroup: 'A-1' })).toContainEqual(['classGroup', offeringContent.validation.classGroupInvalid]);
    expect(issues('create', { ...values, capacity: '' })).toContainEqual(['capacity', offeringContent.validation.capacityInvalid]);
  });
  it('on edit, blocks capacity below enrolment and ignores unit and semester', () => {
    const o = offering({ enrolledCount: 40 });
    expect(issues('edit', { ...values, unitId: '', semesterId: '', capacity: '40' }, o)).toEqual([]);
    expect(issues('edit', { ...values, capacity: '39' }, o)).toContainEqual(['capacity', offeringContent.validation.capacityBelow(40)]);
  });
});

describe('offering error messages', () => {
  it('explains known backend codes in plain language', () => {
    expect(describeOfferingError(new AppError({ kind: 'conflict', code: 'OFFERING_ALREADY_EXISTS', message: 'x' })).message).toMatch(/already has an offering/);
    expect(describeOfferingError(new AppError({ kind: 'conflict', code: 'OFFERING_HAS_ENROLMENTS', message: 'x' })).message).toMatch(/cannot be cancelled/);
  });
  it('falls back to the generic message and leaves unknown text untouched', () => {
    expect(describeOfferingError(new AppError({ kind: 'forbidden', code: 'NOPE', message: 'x' })).message).toMatch(/permission/);
    expect(translateOfferingMessage('Something from the server')).toBe('Something from the server');
  });
});
