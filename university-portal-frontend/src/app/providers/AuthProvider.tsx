import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { sessionEvents } from '../../shared/infrastructure/auth/sessionEvents';
import { AuthContext, identityContainer, type AuthContextValue, type AuthStatus } from '../../features/identity';
import type { CurrentUser } from '../../features/identity';

interface SessionState {
  readonly status: AuthStatus;
  readonly user: CurrentUser | null;
}

const SIGNED_OUT: SessionState = { status: 'unauthenticated', user: null };

/** Owns session state: restores it on load, reacts to expiry, exposes signIn/signOut. */
export function AuthProvider({ children }: { readonly children: ReactNode }) {
  const [state, setState] = useState<SessionState>({ status: 'loading', user: null });

  useEffect(() => {
    let active = true;
    identityContainer.restoreSession
      .execute()
      .then((user) => active && setState(user ? { status: 'authenticated', user } : SIGNED_OUT))
      .catch(() => active && setState(SIGNED_OUT));
    const stopListening = sessionEvents.onExpired(() => setState(SIGNED_OUT));
    return () => {
      active = false;
      stopListening();
    };
  }, []);

  const signIn = useCallback<AuthContextValue['signIn']>(async (input) => {
    const user = await identityContainer.login.execute(input);
    setState({ status: 'authenticated', user });
  }, []);

  const signOut = useCallback<AuthContextValue['signOut']>(async () => {
    await identityContainer.logout.execute();
    setState(SIGNED_OUT);
  }, []);

  const value = useMemo<AuthContextValue>(() => ({ ...state, signIn, signOut }), [state, signIn, signOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
