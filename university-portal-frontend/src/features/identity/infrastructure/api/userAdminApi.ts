import type { HttpClient } from '@/shared/application/ports/HttpClient';
import type { Paginated } from '@/shared/domain/types/Paginated';
import type { NewUser, UserFilters } from '../../domain/repositories/UserAdminRepository';

/** Wire formats. ASSUMED contract, see docs/API_CONTRACT_ASSUMPTIONS.md. */
export interface ManagedUserDto {
  readonly id: string;
  readonly email: string;
  readonly fullName?: string | null;
  readonly roles: readonly string[];
  readonly status: string;
}

export interface RoleDto {
  readonly name: string;
  readonly description?: string | null;
}

export interface UserAdminApi {
  list(filters: UserFilters): Promise<Paginated<ManagedUserDto>>;
  create(input: NewUser): Promise<ManagedUserDto>;
  assignRoles(id: string, roles: readonly string[]): Promise<ManagedUserDto>;
  changeStatus(id: string, status: string): Promise<ManagedUserDto>;
  listRoles(): Promise<readonly RoleDto[]>;
}

export function createUserAdminApi(http: HttpClient): UserAdminApi {
  const userPath = (id: string, suffix = ''): string => `/users/${encodeURIComponent(id)}${suffix}`;
  return {
    list: (filters) => http.get<Paginated<ManagedUserDto>>('/users', { query: { ...filters } }),
    create: (input) => http.post<ManagedUserDto>('/users', input, { idempotent: true }),
    assignRoles: (id, roles) => http.put<ManagedUserDto>(userPath(id, '/roles'), { roles }),
    changeStatus: (id, status) => http.patch<ManagedUserDto>(userPath(id, '/status'), { status }),
    listRoles: () => http.get<readonly RoleDto[]>('/roles'),
  };
}
