import type { Paginated } from '@/shared/domain/types/Paginated';
import type { Policy } from '../../domain/entities/Policy';
import type { NewPolicy, PolicyFilters, PolicyRepository } from '../../domain/repositories/PolicyRepository';
import type { PoliciesApi } from '../api/policiesApi';
import { toPolicy } from '../mappers/policyMapper';

export class HttpPolicyRepository implements PolicyRepository {
  constructor(private readonly api: PoliciesApi) {}

  async list(filters: PolicyFilters): Promise<Paginated<Policy>> {
    const page = await this.api.list(filters);
    return { ...page, items: page.items.map(toPolicy) };
  }
  async draft(input: NewPolicy): Promise<Policy> {
    return toPolicy(await this.api.draft(input));
  }
  async approve(id: string, comment?: string): Promise<Policy> {
    return toPolicy(await this.api.approve(id, comment));
  }
  async reject(id: string, comment: string): Promise<Policy> {
    return toPolicy(await this.api.reject(id, comment));
  }
}
