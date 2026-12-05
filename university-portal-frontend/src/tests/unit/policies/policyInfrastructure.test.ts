import { describe, expect, it } from 'vitest';
import type { PolicyDto } from '@/features/policies/infrastructure/api/policiesApi';
import { toPolicy } from '@/features/policies/infrastructure/mappers/policyMapper';
import { AppError } from '@/shared/domain/errors/AppError';

const dto: PolicyDto = {
  id: 'p1', type: 'RETAKE', version: 1, status: 'ACTIVE', effectiveFrom: '2027-01-01',
  parameters: { maxAttempts: 3 }, createdById: 'u1', createdAt: '2026-12-01T00:00:00Z',
};

describe('toPolicy', () => {
  it('defaults missing optional fields to null', () => {
    expect(toPolicy(dto)).toMatchObject({ note: null, decidedById: null, decidedAt: null, decisionComment: null });
  });
  it('keeps an unknown policy type so the list does not crash', () => {
    expect(toPolicy({ ...dto, type: 'FUTURE_TYPE' }).type).toBe('FUTURE_TYPE');
  });
  it('fails loudly on an unknown status instead of guessing', () => {
    expect(() => toPolicy({ ...dto, status: 'PENDING_REVIEW' })).toThrow(AppError);
  });
});
