import type { Paginated } from '@/shared/domain/types/Paginated';
import type { Department } from '../../domain/entities/Department';
import type { DepartmentChanges, DepartmentFilters, DepartmentRepository, NewDepartment } from '../../domain/repositories/DepartmentRepository';
import type { DepartmentsApi } from '../api/departmentsApi';
import { toDepartment } from '../mappers/departmentMapper';

export class HttpDepartmentRepository implements DepartmentRepository {
  constructor(private readonly api: DepartmentsApi) {}

  async list(filters: DepartmentFilters): Promise<Paginated<Department>> {
    const page = await this.api.list(filters);
    return { ...page, items: page.items.map(toDepartment) };
  }
  async get(id: string): Promise<Department> {
    return toDepartment(await this.api.get(id));
  }
  async create(input: NewDepartment): Promise<Department> {
    return toDepartment(await this.api.create(input));
  }
  async update(id: string, changes: DepartmentChanges): Promise<Department> {
    return toDepartment(await this.api.update(id, changes));
  }
}
