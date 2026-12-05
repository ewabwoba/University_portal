import type { Paginated } from '@/shared/domain/types/Paginated';
import type { Programme } from '../../domain/entities/Programme';
import type { NewProgramme, ProgrammeChanges, ProgrammeFilters, ProgrammeRepository } from '../../domain/repositories/ProgrammeRepository';
import type { ProgrammesApi } from '../api/programmesApi';
import { toProgramme } from '../mappers/programmeMapper';

export class HttpProgrammeRepository implements ProgrammeRepository {
  constructor(private readonly api: ProgrammesApi) {}

  async list(filters: ProgrammeFilters): Promise<Paginated<Programme>> {
    const page = await this.api.list(filters);
    return { ...page, items: page.items.map(toProgramme) };
  }
  async get(id: string): Promise<Programme> {
    return toProgramme(await this.api.get(id));
  }
  async create(input: NewProgramme): Promise<Programme> {
    return toProgramme(await this.api.create(input));
  }
  async update(id: string, changes: ProgrammeChanges): Promise<Programme> {
    return toProgramme(await this.api.update(id, changes));
  }
}
