import type { TokenStore } from '../../../../shared/application/ports/TokenStore';
import type { UseCase } from '../../../../shared/application/types/UseCase';
import type { CurrentUser } from '../../domain/entities/CurrentUser';
import type { AuthRepository } from '../../domain/repositories/AuthRepository';

interface RestoreSessionDeps {
  readonly auth: AuthRepository;
  readonly tokens: TokenStore;
}

/**
 * Re-establishes the user after a page reload. The access token is memory-only, so the first
 * /auth/me call returns 401 and the HTTP client transparently refreshes using the stored refresh token.
 */
export function createRestoreSessionUseCase({ auth, tokens }: RestoreSessionDeps): UseCase<void, CurrentUser | null> {
  return {
    async execute() {
      if (!tokens.getRefreshToken()) return null;
      return auth.getCurrentUser();
    },
  };
}
