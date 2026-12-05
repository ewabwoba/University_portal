import { describe, expect, it, vi } from 'vitest';
import type { TokenPair, TokenStore } from '../../../shared/application/ports/TokenStore';
import { AppError } from '../../../shared/domain/errors/AppError';
import { createLoginUseCase } from '../../../features/identity/application/use-cases/login';
import { createLogoutUseCase } from '../../../features/identity/application/use-cases/logout';
import { createRestoreSessionUseCase } from '../../../features/identity/application/use-cases/restoreSession';
import type { CurrentUser } from '../../../features/identity/domain/entities/CurrentUser';
import type { AuthRepository } from '../../../features/identity/domain/repositories/AuthRepository';

const pair: TokenPair = { accessToken: 'a', refreshToken: 'r' };
const user: CurrentUser = { id: '1', email: 'a@uni.ac.ke', roles: ['STUDENT'], permissions: new Set() };

function fakeTokens(refresh: string | null = null): TokenStore {
  return { getAccessToken: vi.fn(() => null), getRefreshToken: vi.fn(() => refresh), save: vi.fn(), rotate: vi.fn(), clear: vi.fn() };
}
function fakeAuth(overrides: Partial<AuthRepository> = {}): AuthRepository {
  return { login: vi.fn(async () => pair), logout: vi.fn(async () => undefined), getCurrentUser: vi.fn(async () => user), ...overrides };
}

describe('login', () => {
  it('stores tokens with the remember choice and returns the user', async () => {
    const tokens = fakeTokens();
    const result = await createLoginUseCase({ auth: fakeAuth(), tokens }).execute({ email: 'a', password: 'b', remember: true });
    expect(tokens.save).toHaveBeenCalledWith(pair, true);
    expect(result).toBe(user);
  });

  it('clears tokens when loading the user fails', async () => {
    const tokens = fakeTokens();
    const failing = fakeAuth({ getCurrentUser: vi.fn(async () => { throw new AppError({ kind: 'server', message: 'x' }); }) });
    await expect(createLoginUseCase({ auth: failing, tokens }).execute({ email: 'a', password: 'b', remember: false })).rejects.toBeInstanceOf(AppError);
    expect(tokens.clear).toHaveBeenCalled();
  });
});

describe('logout', () => {
  it('clears local tokens even when the server call fails', async () => {
    const tokens = fakeTokens('r');
    const auth = fakeAuth({ logout: vi.fn(async () => { throw new AppError({ kind: 'network', message: 'x' }); }) });
    await createLogoutUseCase({ auth, tokens }).execute();
    expect(tokens.clear).toHaveBeenCalled();
  });
});

describe('restoreSession', () => {
  it('returns null without a refresh token and does not call the API', async () => {
    const auth = fakeAuth();
    expect(await createRestoreSessionUseCase({ auth, tokens: fakeTokens(null) }).execute()).toBeNull();
    expect(auth.getCurrentUser).not.toHaveBeenCalled();
  });

  it('loads the user when a refresh token exists', async () => {
    expect(await createRestoreSessionUseCase({ auth: fakeAuth(), tokens: fakeTokens('r') }).execute()).toBe(user);
  });
});
