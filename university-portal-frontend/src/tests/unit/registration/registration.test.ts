import { describe, expect, it, vi } from 'vitest';
import { createListRegistrationsUseCase, createRegisterForUnitUseCase } from '@/features/registration/application/use-cases/manageRegistrations';
import type { Registration, RegistrationOption } from '@/features/registration/domain/entities/Registration';
import type { RegistrationRepository } from '@/features/registration/domain/repositories/RegistrationRepository';
import { canRegister, requiresPreviousAttempt } from '@/features/registration/domain/value-objects/registrationRules';
import type { RegistrationDto, RegistrationOptionDto } from '@/features/registration/infrastructure/api/registrationsApi';
import { toRegistration, toRegistrationOption } from '@/features/registration/infrastructure/mappers/registrationMapper';
import { describeReason } from '@/features/registration/presentation/content/registrationContent';
import { AppError } from '@/shared/domain/errors/AppError';

const registration: Registration = {
  id: 'r1', category: 'NORMAL', registrationNumber: 'R1', studentName: 'A B', unitCode: 'CS101', unitName: 'Intro',
  semesterLabel: 'S1', status: 'REGISTERED', registeredAt: '2026-09-01T08:00:00Z', previousAttemptId: null,
};
const normal: RegistrationOption = { offeringId: 'o1', unitCode: 'CS101', unitName: 'Intro', semesterLabel: 'S1', category: 'NORMAL', previousAttemptId: null, eligible: true, reasons: [] };
const retake: RegistrationOption = { ...normal, offeringId: 'o2', category: 'RETAKE', previousAttemptId: 'a1' };

const fakeRepo = (): RegistrationRepository => ({
  listMine: vi.fn(async () => [registration]),
  listOptions: vi.fn(async () => [normal]),
  register: vi.fn(async () => registration),
  list: vi.fn(async () => ({ items: [registration], page: 1, limit: 20, total: 1, totalPages: 1 })),
});

async function thrown(promise: Promise<unknown>): Promise<AppError> {
  try {
    await promise;
  } catch (error) {
    if (error instanceof AppError) return error;
  }
  throw new Error('expected an AppError');
}

describe('registration rules (BR-06, BR-07, BR-08)', () => {
  it('requires an earlier attempt for supplementary and retake only', () => {
    expect(requiresPreviousAttempt('NORMAL')).toBe(false);
    expect(requiresPreviousAttempt('SUPPLEMENTARY')).toBe(true);
    expect(requiresPreviousAttempt('RETAKE')).toBe(true);
  });
  it('allows registering only eligible options with the needed attempt link', () => {
    expect(canRegister(normal)).toBe(true);
    expect(canRegister(retake)).toBe(true);
    expect(canRegister({ ...normal, eligible: false, reasons: ['FEE_NOT_CLEARED'] })).toBe(false);
    expect(canRegister({ ...retake, previousAttemptId: null })).toBe(false);
  });
});

describe('registerForUnit', () => {
  it('sends a normal registration without an attempt link', async () => {
    const repo = fakeRepo();
    await createRegisterForUnitUseCase(repo).execute(normal);
    expect(repo.register).toHaveBeenCalledWith({ category: 'NORMAL', offeringId: 'o1' });
  });
  it('sends the earlier attempt for a retake or supplementary', async () => {
    const repo = fakeRepo();
    await createRegisterForUnitUseCase(repo).execute(retake);
    expect(repo.register).toHaveBeenCalledWith({ category: 'RETAKE', offeringId: 'o2', previousAttemptId: 'a1' });
  });
  it('refuses an ineligible option without calling the API', async () => {
    const repo = fakeRepo();
    const error = await thrown(createRegisterForUnitUseCase(repo).execute({ ...normal, eligible: false, reasons: ['WINDOW_CLOSED'] }));
    expect(error).toMatchObject({ kind: 'conflict', code: 'REGISTRATION_NOT_ELIGIBLE' });
    expect(repo.register).not.toHaveBeenCalled();
  });
  it('refuses a supplementary with no earlier attempt', async () => {
    const repo = fakeRepo();
    const error = await thrown(createRegisterForUnitUseCase(repo).execute({ ...retake, category: 'SUPPLEMENTARY', previousAttemptId: null }));
    expect(error.code).toBe('REGISTRATION_MISSING_ATTEMPT');
    expect(repo.register).not.toHaveBeenCalled();
  });
});

describe('listRegistrations (staff)', () => {
  it('trims search and drops blank filters', async () => {
    const repo = fakeRepo();
    await createListRegistrationsUseCase(repo).execute({ page: 1, search: ' cs101 ', semesterId: '', category: 'RETAKE' });
    expect(repo.list).toHaveBeenCalledWith({ page: 1, search: 'cs101', category: 'RETAKE' });
  });
});

describe('mappers', () => {
  const dto: RegistrationDto = {
    id: 'r1', category: 'SUPPLEMENTARY', registrationNumber: 'R1', studentName: 'A B', unitCode: 'U', unitName: 'N',
    semesterLabel: 'S', status: 'REGISTERED', registeredAt: '2026-09-01T00:00:00Z',
  };
  it('keeps the category and defaults a missing attempt link to null', () => {
    expect(toRegistration(dto)).toMatchObject({ category: 'SUPPLEMENTARY', previousAttemptId: null });
  });
  it('fails loudly on an unknown category or status', () => {
    expect(() => toRegistration({ ...dto, category: 'RESIT' })).toThrow(AppError);
    expect(() => toRegistration({ ...dto, status: 'DROPPED' })).toThrow(AppError);
  });
  it('maps options with empty reasons by default and rejects an unknown category', () => {
    const option: RegistrationOptionDto = { offeringId: 'o', unitCode: 'U', unitName: 'N', semesterLabel: 'S', category: 'NORMAL', eligible: true };
    expect(toRegistrationOption(option)).toMatchObject({ reasons: [], previousAttemptId: null });
    expect(() => toRegistrationOption({ ...option, category: 'RESIT' })).toThrow(AppError);
  });
});

describe('describeReason', () => {
  it('explains known codes and exposes unknown ones so they can be reported', () => {
    expect(describeReason('FEE_NOT_CLEARED')).toMatch(/fees/i);
    expect(describeReason('SOMETHING_NEW')).toContain('SOMETHING_NEW');
  });
});
