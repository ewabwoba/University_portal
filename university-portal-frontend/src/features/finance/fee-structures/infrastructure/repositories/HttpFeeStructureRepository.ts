import type { Paginated } from '@/shared/domain/types/Paginated';
import type { FeeStructure } from '../../domain/entities/FeeStructure';
import type { FeeStructureFilters, FeeStructureRepository, NewFeeStructure } from '../../domain/repositories/FeeStructureRepository';
import type { FeeStructuresApi } from '../api/feeStructuresApi';
import { toFeeStructure } from '../mappers/feeStructureMapper';

export class HttpFeeStructureRepository implements FeeStructureRepository {
  constructor(private readonly api: FeeStructuresApi) {}

  async list(filters: FeeStructureFilters): Promise<Paginated<FeeStructure>> {
    const page = await this.api.list(filters);
    return { ...page, items: page.items.map(toFeeStructure) };
  }
  async create(input: NewFeeStructure): Promise<FeeStructure> {
    return toFeeStructure(await this.api.create(input));
  }
}
