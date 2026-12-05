import { httpClient, tokenStore } from '../../shared/infrastructure/http/httpClient';
import { createLoginUseCase } from './application/use-cases/login';
import { createLogoutUseCase } from './application/use-cases/logout';
import { createRestoreSessionUseCase } from './application/use-cases/restoreSession';
import { createAuthApi } from './infrastructure/api/authApi';
import { HttpAuthRepository } from './infrastructure/repositories/HttpAuthRepository';

/** Composition root for the identity feature: the only place that knows concrete implementations. */
const auth = new HttpAuthRepository(createAuthApi(httpClient));

export const identityContainer = {
  login: createLoginUseCase({ auth, tokens: tokenStore }),
  logout: createLogoutUseCase({ auth, tokens: tokenStore }),
  restoreSession: createRestoreSessionUseCase({ auth, tokens: tokenStore }),
} as const;
