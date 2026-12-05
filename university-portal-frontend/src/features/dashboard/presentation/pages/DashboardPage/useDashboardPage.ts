import { useAuth } from '../../../../identity';

export interface DashboardPageModel {
  readonly email: string;
  readonly roles: readonly string[];
  readonly permissionCount: number;
}

/** Logic for DashboardPage. Role-specific widgets will be composed here as backend modules land. */
export function useDashboardPage(): DashboardPageModel {
  const { user } = useAuth();
  return {
    email: user?.email ?? '',
    roles: user?.roles ?? [],
    permissionCount: user?.permissions.size ?? 0,
  };
}
