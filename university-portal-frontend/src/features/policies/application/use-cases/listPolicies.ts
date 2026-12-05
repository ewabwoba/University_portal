import type { UseCase } from '@/shared/application/types/UseCase';
import type { Paginated } from '@/shared/domain/types/Paginated';
import type { Policy } from '../../domain/entities/Policy';
import type { PolicyFilters, PolicyRepository } from '../../domain/repositories/PolicyRepository';

/** Lists policy versions; undefined filters are dropped so the backend never receives them. */
export function createListPoliciesUseCase(repo: PolicyRepository): UseCase<PolicyFilters, Paginated<Policy>> {
  return {
    execute: ({ page, limit, type, status }) =>
      repo.list({
        ...(page !== undefined ? { page } : {}),
        ...(limit !== undefined ? { limit } : {}),
        ...(type ? { type } : {}),
        ...(status ? { status } : {}),
      }),
  };
}
