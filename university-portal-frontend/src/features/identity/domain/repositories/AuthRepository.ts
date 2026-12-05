import type { TokenPair } from '../../../../shared/application/ports/TokenStore';
import type { CurrentUser } from '../entities/CurrentUser';

export interface Credentials {
  readonly email: string;
  readonly password: string;
}

/** Port for authentication operations. Implemented in infrastructure/repositories. */
export interface AuthRepository {
  login(credentials: Credentials): Promise<TokenPair>;
  logout(refreshToken: string): Promise<void>;
  getCurrentUser(): Promise<CurrentUser>;
}
