import { useContext } from 'react';
import { AuthContext, type AuthContextValue } from './AuthContext';

/** Access the session. Must be used under <AuthProvider>. */
export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside <AuthProvider>.');
  return value;
}

/** True when the signed-in user holds `permission`. */
export function usePermission(permission: string): boolean {
  const { user } = useAuth();
  return user ? user.permissions.has(permission) : false;
}
