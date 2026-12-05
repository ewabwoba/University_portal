/** Public API of the identity feature. Other features and the app layer import only from here. */
export { identityContainer } from './identity.container';
export { AuthContext, type AuthContextValue, type AuthStatus } from './presentation/hooks/AuthContext';
export { useAuth, usePermission } from './presentation/hooks/useAuth';
export { hasPermission, type CurrentUser } from './domain/entities/CurrentUser';
export { LoginPage } from './presentation/pages/LoginPage';
export { UserListPage } from './presentation/pages/UserListPage';
