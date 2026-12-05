import type { TokenStore } from '../../../../shared/application/ports/TokenStore';
import type { UseCase } from '../../../../shared/application/types/UseCase';
import type { CurrentUser } from '../../domain/entities/CurrentUser';
import type { AuthRepository } from '../../domain/repositories/AuthRepository';
import type { LoginInput } from '../dto/LoginInput';

interface LoginDeps {
  readonly auth: AuthRepository;
  readonly tokens: TokenStore;
}

/** Signs in, stores the tokens, and loads the user's roles and permissions. */
export function createLoginUseCase({ auth, tokens }: LoginDeps): UseCase<LoginInput, CurrentUser> {
  return {
    async execute({ email, password, remember }) {
      const pair = await auth.login({ email, password });
      tokens.save(pair, remember);
      try {
        return await auth.getCurrentUser();
      } catch (error) {
        tokens.clear();
        throw error;
      }
    },
  };
}
