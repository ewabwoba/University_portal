import type { Paginated } from '@/shared/domain/types/Paginated';
import type { Campus } from '../../domain/entities/Campus';
import type {
  CampusChanges,
  CampusFilters,
  CampusRepository,
  NewCampus,
} from '../../domain/repositories/CampusRepository';
import type { CampusesApi } from '../api/campusesApi';
import { toCampus } from '../mappers/campusMapper';

export class HttpCampusRepository implements CampusRepository {
  constructor(private readonly api: CampusesApi) {}

  async list(filters: CampusFilters): Promise<Paginated<Campus>> {
    const page = await this.api.list(filters);
    return { ...page, items: page.items.map(toCampus) };
  }

  async create(input: NewCampus): Promise<Campus> {
    return toCampus(await this.api.create(input));
  }

  async update(id: string, changes: CampusChanges): Promise<Campus> {
    return toCampus(await this.api.update(id, changes));
  }
}
