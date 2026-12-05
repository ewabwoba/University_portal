import { httpClient } from '@/shared/infrastructure/http/httpClient';
import { createApprovePolicyUseCase, createRejectPolicyUseCase } from './application/use-cases/decidePolicy';
import { createDraftPolicyUseCase } from './application/use-cases/draftPolicy';
import { createListPoliciesUseCase } from './application/use-cases/listPolicies';
import { createPoliciesApi } from './infrastructure/api/policiesApi';
import { HttpPolicyRepository } from './infrastructure/repositories/HttpPolicyRepository';

/** Composition root for policies. Other features read active policies through this feature's index. */
const repository = new HttpPolicyRepository(createPoliciesApi(httpClient));

export const policyContainer = {
  list: createListPoliciesUseCase(repository),
  draft: createDraftPolicyUseCase(repository),
  approve: createApprovePolicyUseCase(repository),
  reject: createRejectPolicyUseCase(repository),
} as const;
