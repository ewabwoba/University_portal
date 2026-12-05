import type { UseCase } from '@/shared/application/types/UseCase';
import { AppError, type FieldError } from '@/shared/domain/errors/AppError';
import type { Paginated } from '@/shared/domain/types/Paginated';
import { isValidEmail } from '@/shared/domain/value-objects/email';
import type { ManagedUser, RoleSummary, UserStatus } from '../../domain/entities/ManagedUser';
import type { NewUser, UserAdminRepository, UserFilters } from '../../domain/repositories/UserAdminRepository';
import { canChangeStatusOf, removesOwnSuperAdmin } from '../../domain/value-objects/userRules';

export const SELF_SUSPEND_CODE = 'SELF_SUSPEND';
export const SELF_DEMOTE_CODE = 'SELF_DEMOTE';

export interface AssignRolesInput {
  readonly user: ManagedUser;
  readonly actorId: string;
  readonly roles: readonly string[];
}

export interface ChangeUserStatusInput {
  readonly user: ManagedUser;
  readonly actorId: string;
  readonly status: UserStatus;
}

const unique = (values: readonly string[]): string[] => [...new Set(values)];

export function createListUsersUseCase(repo: UserAdminRepository): UseCase<UserFilters, Paginated<ManagedUser>> {
  return {
    execute: ({ page, limit, search, role, status }) => {
      const term = search?.trim();
      return repo.list({
        ...(page !== undefined ? { page } : {}),
        ...(limit !== undefined ? { limit } : {}),
        ...(term ? { search: term } : {}),
        ...(role ? { role } : {}),
        ...(status ? { status } : {}),
      });
    },
  };
}

/** Validates (rule codes under each field), normalises and creates a user. A user needs at least one role. */
export function createCreateUserUseCase(repo: UserAdminRepository): UseCase<NewUser, ManagedUser> {
  return {
    async execute({ email, fullName, roles }) {
      const cleanEmail = email.trim().toLowerCase();
      const cleanName = fullName.trim();
      const errors: FieldError[] = [];
      if (cleanEmail === '') errors.push({ field: 'email', messages: ['required'] });
      else if (!isValidEmail(cleanEmail)) errors.push({ field: 'email', messages: ['invalid'] });
      if (cleanName === '') errors.push({ field: 'fullName', messages: ['required'] });
      if (roles.length === 0) errors.push({ field: 'roles', messages: ['required'] });
      if (errors.length > 0) throw new AppError({ kind: 'validation', message: 'Invalid user.', fieldErrors: errors });
      return repo.create({ email: cleanEmail, fullName: cleanName, roles: unique(roles) });
    },
  };
}

/** Replaces a user's roles. Requires at least one, and blocks removing your own SUPER_ADMIN (lockout). */
export function createAssignRolesUseCase(repo: UserAdminRepository): UseCase<AssignRolesInput, ManagedUser> {
  return {
    async execute({ user, actorId, roles }) {
      if (roles.length === 0) {
        throw new AppError({ kind: 'validation', message: 'Select at least one role.', fieldErrors: [{ field: 'roles', messages: ['required'] }] });
      }
      if (removesOwnSuperAdmin(user, actorId, roles)) {
        throw new AppError({ kind: 'forbidden', message: 'You cannot remove your own super admin role.', code: SELF_DEMOTE_CODE });
      }
      return repo.assignRoles(user.id, unique(roles));
    },
  };
}

/** Suspends or reactivates a user. Blocks changing your own status (lockout). */
export function createChangeUserStatusUseCase(repo: UserAdminRepository): UseCase<ChangeUserStatusInput, ManagedUser> {
  return {
    async execute({ user, actorId, status }) {
      if (!canChangeStatusOf(user, actorId)) {
        throw new AppError({ kind: 'forbidden', message: 'You cannot change your own status.', code: SELF_SUSPEND_CODE });
      }
      return repo.changeStatus(user.id, status);
    },
  };
}

export function createListRolesUseCase(repo: UserAdminRepository): UseCase<void, readonly RoleSummary[]> {
  return { execute: () => repo.listRoles() };
}
