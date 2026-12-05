import type { Paginated } from '@/shared/domain/types/Paginated';
import type { Faculty } from '../../domain/entities/Faculty';
import type { FacultyChanges, FacultyFilters, FacultyRepository, NewFaculty } from '../../domain/repositories/FacultyRepository';
import type { FacultiesApi } from '../api/facultiesApi';
import { toFaculty } from '../mappers/facultyMapper';

export class HttpFacultyRepository implements FacultyRepository {
  constructor(private readonly api: FacultiesApi) {}

  async list(filters: FacultyFilters): Promise<Paginated<Faculty>> {
    const page = await this.api.list(filters);
    return { ...page, items: page.items.map(toFaculty) };
  }
  async get(id: string): Promise<Faculty> {
    return toFaculty(await this.api.get(id));
  }
  async create(input: NewFaculty): Promise<Faculty> {
    return toFaculty(await this.api.create(input));
  }
  async update(id: string, changes: FacultyChanges): Promise<Faculty> {
    return toFaculty(await this.api.update(id, changes));
  }
}
