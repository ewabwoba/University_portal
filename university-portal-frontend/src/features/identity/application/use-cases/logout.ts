import type { TokenStore } from '../../../../shared/application/ports/TokenStore';
import type { UseCase } from '../../../../shared/application/types/UseCase';
import type { AuthRepository } from '../../domain/repositories/AuthRepository';

interface LogoutDeps {
  readonly auth: AuthRepository;
  readonly tokens: TokenStore;
}

/** Revokes the refresh token server-side (best effort) and always clears local tokens. */
export function createLogoutUseCase({ auth, tokens }: LogoutDeps): UseCase<void, void> {
  return {
    async execute() {
      const refreshToken = tokens.getRefreshToken();
      try {
        if (refreshToken) await auth.logout(refreshToken);
      } catch {
        // Ignored on purpose: the user must be signed out locally even if the server is unreachable.
      } finally {
        tokens.clear();
      }
    },
  };
}
