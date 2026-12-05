import { SystemRoles } from '@/shared/domain/types/access';
import type { ManagedUser } from '../entities/ManagedUser';

/** Lockout guard: an administrator may not suspend their own account. */
export const canChangeStatusOf = (target: ManagedUser, actorId: string): boolean => target.id !== actorId;

/** Lockout guard: an administrator may not remove their own SUPER_ADMIN role. */
export const removesOwnSuperAdmin = (target: ManagedUser, actorId: string, nextRoles: readonly string[]): boolean =>
  target.id === actorId && target.roles.includes(SystemRoles.SUPER_ADMIN) && !nextRoles.includes(SystemRoles.SUPER_ADMIN);

/** True when the two role sets differ (order ignored), so a no-op save can be skipped. */
export const rolesChanged = (current: readonly string[], next: readonly string[]): boolean =>
  current.length !== next.length || current.some((role) => !next.includes(role));
