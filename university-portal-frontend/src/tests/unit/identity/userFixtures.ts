import { vi } from 'vitest';
import type { ManagedUser } from '@/features/identity/domain/entities/ManagedUser';
import type { UserAdminRepository } from '@/features/identity/domain/repositories/UserAdminRepository';

export const adminUser: ManagedUser = { id: 'admin', email: 'admin@uni.ac.ke', fullName: 'Ada Admin', roles: ['SUPER_ADMIN', 'REGISTRAR'], status: 'ACTIVE' };
export const lecturer: ManagedUser = { id: 'lec', email: 'lec@uni.ac.ke', fullName: 'Leo Lecturer', roles: ['LECTURER'], status: 'ACTIVE' };

export function fakeUserRepo(): UserAdminRepository {
  return {
    list: vi.fn(async () => ({ items: [adminUser], page: 1, limit: 20, total: 1, totalPages: 1 })),
    create: vi.fn(async () => lecturer),
    assignRoles: vi.fn(async () => lecturer),
    changeStatus: vi.fn(async () => lecturer),
    listRoles: vi.fn(async () => [{ name: 'LECTURER', description: null }]),
  };
}
