import type { Paginated } from '@/shared/domain/types/Paginated';
import type { Unit } from '../../domain/entities/Unit';
import type { NewUnit, UnitChanges, UnitFilters, UnitRepository } from '../../domain/repositories/UnitRepository';
import type { UnitsApi } from '../api/unitsApi';
import { toUnit } from '../mappers/unitMapper';

export class HttpUnitRepository implements UnitRepository {
  constructor(private readonly api: UnitsApi) {}

  async list(filters: UnitFilters): Promise<Paginated<Unit>> {
    const page = await this.api.list(filters);
    return { ...page, items: page.items.map(toUnit) };
  }
  async get(id: string): Promise<Unit> {
    return toUnit(await this.api.get(id));
  }
  async create(input: NewUnit): Promise<Unit> {
    return toUnit(await this.api.create(input));
  }
  async update(id: string, changes: UnitChanges): Promise<Unit> {
    return toUnit(await this.api.update(id, changes));
  }
}
