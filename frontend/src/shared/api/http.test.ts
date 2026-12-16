import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiFetch, ApiError } from './http';

function mockFetch(response: Response) {
  const fn = vi.fn().mockResolvedValue(response);
  vi.stubGlobal('fetch', fn);
  return fn;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('apiFetch', () => {
  it('returns the parsed JSON body', async () => {
    mockFetch(Response.json({ email: 'a@b.com' }));
    await expect(apiFetch<{ email: string }>('/api/v1/me')).resolves.toEqual({ email: 'a@b.com' });
  });

  it('returns undefined for 204', async () => {
    mockFetch(new Response(null, { status: 204 }));
    await expect(apiFetch('/api/v1/auth/logout', { method: 'POST' })).resolves.toBeUndefined();
  });

  it('sends the body as JSON', async () => {
    const fn = mockFetch(Response.json({}));
    await apiFetch('/api/v1/auth/login', { method: 'POST', body: { email: 'a@b.com' } });
    const init = fn.mock.calls[0][1] as RequestInit;
    expect(init.method).toBe('POST');
    expect(init.body).toBe('{"email":"a@b.com"}');
    expect(init.headers).toEqual({ 'Content-Type': 'application/json' });
  });

  it('throws ApiError with the problem detail and Retry-After', async () => {
    mockFetch(
      new Response(JSON.stringify({ title: 'Locked', detail: 'Try later' }), {
        status: 429,
        headers: { 'Retry-After': '120' },
      }),
    );
    const error = await apiFetch('/x').catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 429, retryAfterSeconds: 120, message: 'Try later' });
  });

  it('copes with an error body that is not JSON', async () => {
    mockFetch(new Response('Bad gateway', { status: 502 }));
    const error = await apiFetch('/x').catch((e: unknown) => e);
    expect(error).toMatchObject({ status: 502, problem: null, retryAfterSeconds: null });
  });

  it('ignores a Retry-After that is not a number', async () => {
    mockFetch(new Response('{}', { status: 429, headers: { 'Retry-After': 'soon' } }));
    const error = await apiFetch('/x').catch((e: unknown) => e);
    expect(error).toMatchObject({ retryAfterSeconds: null });
  });
});
