import { AppError } from '@/shared/domain/errors/AppError';
import { USER_STATUSES, type ManagedUser, type RoleSummary, type UserStatus } from '../../domain/entities/ManagedUser';
import type { ManagedUserDto, RoleDto } from '../api/userAdminApi';

const isUserStatus = (value: string): value is UserStatus => (USER_STATUSES as readonly string[]).includes(value);

/** Fails loudly on an unknown status: guessing could offer the wrong action (suspend vs reactivate). */
export function toManagedUser(dto: ManagedUserDto): ManagedUser {
  if (!isUserStatus(dto.status)) {
    throw new AppError({ kind: 'unknown', message: `Unrecognised user status: ${dto.status}` });
  }
  return { id: dto.id, email: dto.email, fullName: dto.fullName ?? null, roles: dto.roles, status: dto.status };
}

export const toRoleSummary = (dto: RoleDto): RoleSummary => ({ name: dto.name, description: dto.description ?? null });
