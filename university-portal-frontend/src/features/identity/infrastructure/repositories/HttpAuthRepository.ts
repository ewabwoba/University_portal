import type { TokenPair } from '../../../../shared/application/ports/TokenStore';
import type { CurrentUser } from '../../domain/entities/CurrentUser';
import type { AuthRepository, Credentials } from '../../domain/repositories/AuthRepository';
import type { AuthApi } from '../api/authApi';
import { toCurrentUser } from '../mappers/currentUserMapper';

export class HttpAuthRepository implements AuthRepository {
  constructor(private readonly api: AuthApi) {}

  async login({ email, password }: Credentials): Promise<TokenPair> {
    const { accessToken, refreshToken } = await this.api.login(email, password);
    return { accessToken, refreshToken };
  }

  logout(refreshToken: string): Promise<void> {
    return this.api.logout(refreshToken);
  }

  async getCurrentUser(): Promise<CurrentUser> {
    return toCurrentUser(await this.api.me());
  }
}
