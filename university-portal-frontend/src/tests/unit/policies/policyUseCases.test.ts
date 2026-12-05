import { describe, expect, it } from 'vitest';
import { createApprovePolicyUseCase, createRejectPolicyUseCase } from '@/features/policies/application/use-cases/decidePolicy';
import { createDraftPolicyUseCase } from '@/features/policies/application/use-cases/draftPolicy';
import { createListPoliciesUseCase } from '@/features/policies/application/use-cases/listPolicies';
import { AppError } from '@/shared/domain/errors/AppError';
import { draftPolicy, fakePolicyRepo } from './fixtures';

const feeRaw = { mode: 'PERCENTAGE', minimumPercentage: '60', minimumAmount: '', separateExamThreshold: 'false', examMinimumPercentage: '' };

async function thrown(promise: Promise<unknown>): Promise<AppError> {
  try {
    await promise;
  } catch (error) {
    if (error instanceof AppError) return error;
  }
  throw new Error('expected an AppError');
}

describe('listPolicies', () => {
  it('drops unset filters', async () => {
    const repo = fakePolicyRepo();
    await createListPoliciesUseCase(repo).execute({ page: 1, status: 'DRAFT' });
    expect(repo.list).toHaveBeenCalledWith({ page: 1, status: 'DRAFT' });
  });
});

describe('draftPolicy', () => {
  it('sends typed parameters, trims the note and omits an empty one', async () => {
    const repo = fakePolicyRepo();
    const useCase = createDraftPolicyUseCase(repo);
    await useCase.execute({ type: 'FEE_CLEARANCE', effectiveFrom: '2027-01-01', rawParameters: feeRaw, note: '  per Senate minute  ' });
    expect(repo.draft).toHaveBeenLastCalledWith({
      type: 'FEE_CLEARANCE',
      effectiveFrom: '2027-01-01',
      parameters: { mode: 'PERCENTAGE', minimumPercentage: 60, separateExamThreshold: false },
      note: 'per Senate minute',
    });
    await useCase.execute({ type: 'FEE_CLEARANCE', effectiveFrom: '2027-01-01', rawParameters: feeRaw, note: '  ' });
    expect(repo.draft).toHaveBeenLastCalledWith(expect.not.objectContaining({ note: expect.anything() }));
  });
  it('reports every invalid field with rule codes and never calls the API', async () => {
    const repo = fakePolicyRepo();
    const error = await thrown(
      createDraftPolicyUseCase(repo).execute({ type: 'FEE_CLEARANCE', effectiveFrom: '2027-02-30', rawParameters: { ...feeRaw, minimumPercentage: '' } }),
    );
    expect(error.kind).toBe('validation');
    expect(error.fieldErrors).toEqual(
      expect.arrayContaining([
        { field: 'parameters.minimumPercentage', messages: ['required'] },
        { field: 'effectiveFrom', messages: ['invalid'] },
      ]),
    );
    expect(repo.draft).not.toHaveBeenCalled();
  });
});

describe('approvePolicy', () => {
  it('approves a pending draft for a different user, passing a trimmed comment', async () => {
    const repo = fakePolicyRepo();
    await createApprovePolicyUseCase(repo).execute({ policy: draftPolicy, actorId: 'approver', comment: ' ok ' });
    expect(repo.approve).toHaveBeenCalledWith('p1', 'ok');
  });
  it('omits a blank comment', async () => {
    const repo = fakePolicyRepo();
    await createApprovePolicyUseCase(repo).execute({ policy: draftPolicy, actorId: 'approver', comment: '   ' });
    expect(repo.approve).toHaveBeenCalledWith('p1', undefined);
  });
  it('blocks self-approval locally with a stable code', async () => {
    const repo = fakePolicyRepo();
    const error = await thrown(createApprovePolicyUseCase(repo).execute({ policy: draftPolicy, actorId: 'drafter' }));
    expect(error).toMatchObject({ kind: 'forbidden', code: 'SELF_APPROVAL' });
    expect(repo.approve).not.toHaveBeenCalled();
  });
  it('refuses a policy that is no longer pending', async () => {
    const repo = fakePolicyRepo();
    const error = await thrown(createApprovePolicyUseCase(repo).execute({ policy: { ...draftPolicy, status: 'ACTIVE' }, actorId: 'approver' }));
    expect(error).toMatchObject({ kind: 'conflict', code: 'POLICY_NOT_PENDING' });
  });
});

describe('rejectPolicy', () => {
  it('requires a reason', async () => {
    const repo = fakePolicyRepo();
    const error = await thrown(createRejectPolicyUseCase(repo).execute({ policy: draftPolicy, comment: '   ' }));
    expect(error.fieldErrors).toEqual([{ field: 'comment', messages: ['required'] }]);
    expect(repo.reject).not.toHaveBeenCalled();
  });
  it('sends the trimmed reason', async () => {
    const repo = fakePolicyRepo();
    await createRejectPolicyUseCase(repo).execute({ policy: draftPolicy, comment: ' threshold too low ' });
    expect(repo.reject).toHaveBeenCalledWith('p1', 'threshold too low');
  });
});
