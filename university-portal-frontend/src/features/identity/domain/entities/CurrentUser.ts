/** The authenticated user as the UI needs it (from GET /auth/me). */
export interface CurrentUser {
  readonly id: string;
  readonly email: string;
  readonly roles: readonly string[];
  readonly permissions: ReadonlySet<string>;
}

/** True when the user holds the permission. SUPER_ADMIN receives every permission from the backend. */
export const hasPermission = (user: CurrentUser, permission: string): boolean =>
  user.permissions.has(permission);
