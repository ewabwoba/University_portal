import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppError } from '@/shared/domain/errors/AppError';
import { FetchHttpClient } from '@/shared/infrastructure/http/apiClient';
import type { AuthInterceptor } from '@/shared/infrastructure/http/interceptors';

// A string body: jsdom's Blob has no stream(), which Response needs.
const pdf = (): Response => new Response('%PDF-1.7', { status: 200, headers: { 'Content-Type': 'application/pdf' } });

function makeClient(refresh: () => Promise<boolean> = async () => false) {
  const auth: AuthInterceptor = { authorize: (headers) => headers.set('Authorization', 'Bearer t'), refresh };
  return new FetchHttpClient('http://api.test', auth);
}

afterEach(() => vi.unstubAllGlobals());

describe('FetchHttpClient.getBlob', () => {
  it('returns the binary body and sends auth with a non-JSON Accept header', async () => {
    const fetchMock = vi.fn(async () => pdf());
    vi.stubGlobal('fetch', fetchMock);
    const blob = await makeClient().getBlob('/me/exam-cards/ABC/pdf');
    expect(await blob.text()).toBe('%PDF-1.7');
    const init = (fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1];
    const headers = new Headers(init.headers);
    expect(headers.get('Authorization')).toBe('Bearer t');
    expect(headers.get('Accept')).toBe('*/*');
  });

  it('refreshes the session once on 401 and retries', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(null, { status: 401 }))
      .mockResolvedValueOnce(pdf());
    vi.stubGlobal('fetch', fetchMock);
    const refresh = vi.fn(async () => true);
    await makeClient(refresh).getBlob('/x');
    expect(refresh).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('maps an error response to an AppError', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ status: 404, title: 'Not found' }), { status: 404 })));
    await expect(makeClient().getBlob('/missing')).rejects.toMatchObject({ kind: 'not_found' });
    await expect(makeClient().getBlob('/missing')).rejects.toBeInstanceOf(AppError);
  });

  it('does not refresh when the call opts out of auth', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(null, { status: 401 })));
    const refresh = vi.fn(async () => true);
    await expect(makeClient(refresh).getBlob('/public', { skipAuth: true })).rejects.toBeInstanceOf(AppError);
    expect(refresh).not.toHaveBeenCalled();
  });
});
