import type { Paginated } from '@/shared/domain/types/Paginated';
import type { Policy, PolicyParameters, PolicyStatus } from '../entities/Policy';
import type { PolicyTypeKey } from '../value-objects/policyTypes';

export interface PolicyFilters {
  readonly page?: number;
  readonly limit?: number;
  readonly type?: PolicyTypeKey;
  readonly status?: PolicyStatus;
}

export interface NewPolicy {
  readonly type: PolicyTypeKey;
  readonly effectiveFrom: string;
  readonly parameters: PolicyParameters;
  readonly note?: string;
}

/** Port for policy persistence. Implemented in infrastructure/repositories. */
export interface PolicyRepository {
  list(filters: PolicyFilters): Promise<Paginated<Policy>>;
  /** Creates a new DRAFT version; it is not enforced until approved. */
  draft(input: NewPolicy): Promise<Policy>;
  approve(id: string, comment?: string): Promise<Policy>;
  reject(id: string, comment: string): Promise<Policy>;
}
