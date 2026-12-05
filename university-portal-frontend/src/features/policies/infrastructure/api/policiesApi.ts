import type { HttpClient } from '@/shared/application/ports/HttpClient';
import type { Paginated } from '@/shared/domain/types/Paginated';
import type { NewPolicy, PolicyFilters } from '../../domain/repositories/PolicyRepository';

/** Wire format of a policy version. ASSUMED contract, see docs/API_CONTRACT_ASSUMPTIONS.md. */
export interface PolicyDto {
  readonly id: string;
  readonly type: string;
  readonly version: number;
  readonly status: string;
  readonly effectiveFrom: string;
  readonly parameters: Readonly<Record<string, string | number | boolean>>;
  readonly note?: string | null;
  readonly createdById: string;
  readonly createdAt: string;
  readonly decidedById?: string | null;
  readonly decidedAt?: string | null;
  readonly decisionComment?: string | null;
}

export interface PoliciesApi {
  list(filters: PolicyFilters): Promise<Paginated<PolicyDto>>;
  draft(input: NewPolicy): Promise<PolicyDto>;
  approve(id: string, comment?: string): Promise<PolicyDto>;
  reject(id: string, comment: string): Promise<PolicyDto>;
}

export function createPoliciesApi(http: HttpClient): PoliciesApi {
  const path = (id: string, action: string): string => `/policies/${encodeURIComponent(id)}/${action}`;
  return {
    list: (filters) => http.get<Paginated<PolicyDto>>('/policies', { query: { ...filters } }),
    draft: (input) => http.post<PolicyDto>('/policies', input, { idempotent: true }),
    approve: (id, comment) => http.post<PolicyDto>(path(id, 'approve'), comment ? { comment } : {}, { idempotent: true }),
    reject: (id, comment) => http.post<PolicyDto>(path(id, 'reject'), { comment }, { idempotent: true }),
  };
}
