export const USER_STATUSES = ['ACTIVE', 'SUSPENDED'] as const;
export type UserStatus = (typeof USER_STATUSES)[number];

/** A portal account as seen by an administrator (backend GET /users). ASSUMED contract. */
export interface ManagedUser {
  readonly id: string;
  readonly email: string;
  readonly fullName: string | null;
  /** Role names as issued by the backend; a user may hold several. */
  readonly roles: readonly string[];
  readonly status: UserStatus;
}

export interface RoleSummary {
  readonly name: string;
  readonly description: string | null;
}
