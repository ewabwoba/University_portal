import type { Paginated } from '@/shared/domain/types/Paginated';
import type { ManagedUser, RoleSummary, UserStatus } from '../../domain/entities/ManagedUser';
import type { NewUser, UserAdminRepository, UserFilters } from '../../domain/repositories/UserAdminRepository';
import type { UserAdminApi } from '../api/userAdminApi';
import { toManagedUser, toRoleSummary } from '../mappers/managedUserMapper';

export class HttpUserAdminRepository implements UserAdminRepository {
  constructor(private readonly api: UserAdminApi) {}

  async list(filters: UserFilters): Promise<Paginated<ManagedUser>> {
    const page = await this.api.list(filters);
    return { ...page, items: page.items.map(toManagedUser) };
  }
  async create(input: NewUser): Promise<ManagedUser> {
    return toManagedUser(await this.api.create(input));
  }
  async assignRoles(id: string, roles: readonly string[]): Promise<ManagedUser> {
    return toManagedUser(await this.api.assignRoles(id, roles));
  }
  async changeStatus(id: string, status: UserStatus): Promise<ManagedUser> {
    return toManagedUser(await this.api.changeStatus(id, status));
  }
  async listRoles(): Promise<readonly RoleSummary[]> {
    return (await this.api.listRoles()).map(toRoleSummary);
  }
}
