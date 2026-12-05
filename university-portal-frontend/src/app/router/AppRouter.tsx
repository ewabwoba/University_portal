import { Navigate, RouterProvider, createBrowserRouter } from 'react-router-dom';
import { VerifyExamCardPage } from '../../features/examinations';
import { LoginPage } from '../../features/identity';
import { ROUTES } from '../../shared/presentation/routes';
import { AppShell } from './AppShell';
import { ProtectedRoute, PublicOnlyRoute } from './ProtectedRoute';
import { APP_ROUTES } from './routeConfig';

const router = createBrowserRouter([
  { path: ROUTES.login, element: <PublicOnlyRoute><LoginPage /></PublicOnlyRoute> },
  // Public on purpose: a lecturer or invigilator can confirm a card without an account.
  { path: `${ROUTES.verifyCard}/:reference`, element: <VerifyExamCardPage /> },
  {
    element: <ProtectedRoute><AppShell /></ProtectedRoute>,
    children: APP_ROUTES.map((route) => ({
      path: route.path,
      element: route.permission ? <ProtectedRoute permission={route.permission}>{route.element}</ProtectedRoute> : route.element,
    })),
  },
  { path: '*', element: <Navigate to={ROUTES.dashboard} replace /> },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
