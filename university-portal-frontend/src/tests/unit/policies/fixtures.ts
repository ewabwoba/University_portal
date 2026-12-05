import { vi } from 'vitest';
import type { Policy } from '@/features/policies/domain/entities/Policy';
import type { PolicyRepository } from '@/features/policies/domain/repositories/PolicyRepository';

export const draftPolicy: Policy = {
  id: 'p1',
  type: 'FEE_CLEARANCE',
  version: 2,
  status: 'DRAFT',
  effectiveFrom: '2027-01-01',
  parameters: { mode: 'FULL', separateExamThreshold: false },
  note: null,
  createdById: 'drafter',
  createdAt: '2026-12-01T08:00:00Z',
  decidedById: null,
  decidedAt: null,
  decisionComment: null,
};

export function fakePolicyRepo(): PolicyRepository {
  return {
    list: vi.fn(async () => ({ items: [draftPolicy], page: 1, limit: 10, total: 1, totalPages: 1 })),
    draft: vi.fn(async () => draftPolicy),
    approve: vi.fn(async () => ({ ...draftPolicy, status: 'ACTIVE' as const })),
    reject: vi.fn(async () => ({ ...draftPolicy, status: 'REJECTED' as const })),
  };
}
