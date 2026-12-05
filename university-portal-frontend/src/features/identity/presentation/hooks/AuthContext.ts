import { createContext } from 'react';
import type { LoginInput } from '../../application/dto/LoginInput';
import type { CurrentUser } from '../../domain/entities/CurrentUser';

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

export interface AuthContextValue {
  readonly status: AuthStatus;
  readonly user: CurrentUser | null;
  signIn(input: LoginInput): Promise<void>;
  signOut(): Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
