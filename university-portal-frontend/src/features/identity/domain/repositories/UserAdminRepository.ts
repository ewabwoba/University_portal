import type { Paginated } from '@/shared/domain/types/Paginated';
import type { ManagedUser, RoleSummary, UserStatus } from '../entities/ManagedUser';

export interface UserFilters {
  readonly page?: number;
  readonly limit?: number;
  readonly search?: string;
  readonly role?: string;
  readonly status?: UserStatus;
}

export interface NewUser {
  readonly email: string;
  readonly fullName: string;
  readonly roles: readonly string[];
}

/** Port for user administration. Implemented in infrastructure/repositories. */
export interface UserAdminRepository {
  list(filters: UserFilters): Promise<Paginated<ManagedUser>>;
  create(input: NewUser): Promise<ManagedUser>;
  assignRoles(id: string, roles: readonly string[]): Promise<ManagedUser>;
  changeStatus(id: string, status: UserStatus): Promise<ManagedUser>;
  listRoles(): Promise<readonly RoleSummary[]>;
}
