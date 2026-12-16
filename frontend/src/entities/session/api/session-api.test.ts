import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadSession, login, logout, register } from './session-api';

const user = { id: '1', email: 'a@b.com', role: 'USER' };
const unauthorised = () => new Response('{}', { status: 401 });

function queueFetch(...responses: Response[]) {
  const fn = vi.fn();
  responses.forEach((r) => fn.mockResolvedValueOnce(r));
  vi.stubGlobal('fetch', fn);
  return fn;
}

const calledPaths = (fn: ReturnType<typeof vi.fn>) => fn.mock.calls.map((c) => c[0] as string);

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('loadSession', () => {
  it('returns the user when the access cookie is valid', async () => {
    const fn = queueFetch(Response.json(user));
    await expect(loadSession()).resolves.toEqual(user);
    expect(calledPaths(fn)).toEqual(['/api/v1/me']);
  });

  it('refreshes once and retries when the access cookie has expired', async () => {
    const fn = queueFetch(unauthorised(), new Response(null, { status: 204 }), Response.json(user));
    await expect(loadSession()).resolves.toEqual(user);
    expect(calledPaths(fn)).toEqual(['/api/v1/me', '/api/v1/auth/refresh', '/api/v1/me']);
  });

  it('returns null when the refresh cookie is rejected too', async () => {
    queueFetch(unauthorised(), unauthorised());
    await expect(loadSession()).resolves.toBeNull();
  });

  it('throws on server errors instead of pretending nobody is signed in', async () => {
    queueFetch(new Response('{}', { status: 503 }));
    await expect(loadSession()).rejects.toMatchObject({ status: 503 });
  });

  it('throws when the refresh call fails with a server error', async () => {
    queueFetch(unauthorised(), new Response('{}', { status: 500 }));
    await expect(loadSession()).rejects.toMatchObject({ status: 500 });
  });
});

describe('auth calls', () => {
  it('login posts the credentials', async () => {
    const fn = queueFetch(Response.json(user));
    await expect(login({ email: 'a@b.com', password: 'secret-pass-1' })).resolves.toEqual(user);
    expect(calledPaths(fn)).toEqual(['/api/v1/auth/login']);
  });

  it('register posts the credentials', async () => {
    const fn = queueFetch(Response.json(user, { status: 201 }));
    await register({ email: 'a@b.com', password: 'secret-pass-1' });
    expect(calledPaths(fn)).toEqual(['/api/v1/auth/register']);
  });

  it('logout posts to the logout endpoint', async () => {
    const fn = queueFetch(new Response(null, { status: 204 }));
    await logout();
    expect(calledPaths(fn)).toEqual(['/api/v1/auth/logout']);
  });
});
