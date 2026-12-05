import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../features/identity';
import { ErrorBanner } from '../../shared/presentation/components/ErrorBanner';
import { LoadingState } from '../../shared/presentation/components/LoadingState';
import { ROUTES } from '../../shared/presentation/routes';
import { appConfig } from '../config/appConfig';

interface ProtectedRouteProps {
  readonly children: ReactNode;
  /** When set, the signed-in user must also hold this permission. */
  readonly permission?: string;
}

/** Sends signed-out users to login (remembering where they were) and enforces optional permissions. */
export function ProtectedRoute({ children, permission }: ProtectedRouteProps) {
  const { status, user } = useAuth();
  const location = useLocation();
  if (status === 'loading') return <LoadingState label={appConfig.content.loadingSession} />;
  if (status === 'unauthenticated' || !user) {
    return <Navigate to={ROUTES.login} replace state={{ from: location.pathname }} />;
  }
  if (permission && !user.permissions.has(permission)) {
    return <ErrorBanner message={appConfig.content.forbidden} />;
  }
  return <>{children}</>;
}

/** For pages like login: signed-in users are sent to the dashboard instead. */
export function PublicOnlyRoute({ children }: { readonly children: ReactNode }) {
  const { status } = useAuth();
  if (status === 'loading') return <LoadingState label={appConfig.content.loadingSession} />;
  if (status === 'authenticated') return <Navigate to={ROUTES.dashboard} replace />;
  return <>{children}</>;
}
