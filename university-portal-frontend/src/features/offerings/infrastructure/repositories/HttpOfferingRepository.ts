import type { Paginated } from '@/shared/domain/types/Paginated';
import type { Offering } from '../../domain/entities/Offering';
import type { NewOffering, OfferingChanges, OfferingFilters, OfferingRepository } from '../../domain/repositories/OfferingRepository';
import type { OfferingsApi } from '../api/offeringsApi';
import { toOffering } from '../mappers/offeringMapper';

export class HttpOfferingRepository implements OfferingRepository {
  constructor(private readonly api: OfferingsApi) {}

  async list(filters: OfferingFilters): Promise<Paginated<Offering>> {
    const page = await this.api.list(filters);
    return { ...page, items: page.items.map(toOffering) };
  }
  async get(id: string): Promise<Offering> {
    return toOffering(await this.api.get(id));
  }
  async create(input: NewOffering): Promise<Offering> {
    return toOffering(await this.api.create(input));
  }
  async update(id: string, changes: OfferingChanges): Promise<Offering> {
    return toOffering(await this.api.update(id, changes));
  }
}
