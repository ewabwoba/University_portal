import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../features/identity';
import { DashboardLayout } from '../../shared/presentation/layouts/DashboardLayout';
import { ROUTES } from '../../shared/presentation/routes';
import { appConfig } from '../config/appConfig';
import { APP_ROUTES } from './routeConfig';

/** Connects the signed-in session to the presentational DashboardLayout. */
export function AppShell() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const navItems = APP_ROUTES.flatMap((route) =>
    route.navLabel && (!route.permission || user?.permissions.has(route.permission))
      ? [{ label: route.navLabel, path: route.path }]
      : [],
  );
  const handleSignOut = (): void => {
    void signOut().then(() => navigate(ROUTES.login, { replace: true }));
  };
  return (
    <DashboardLayout
      brand={appConfig.appName}
      navItems={navItems}
      userLabel={user?.email ?? ''}
      signOutLabel={appConfig.content.signOut}
      onSignOut={handleSignOut}
    >
      <Outlet />
    </DashboardLayout>
  );
}
