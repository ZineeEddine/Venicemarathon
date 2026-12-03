import { AppError, ErrorCode } from '../../core/error/AppError';
import HttpClient from '../../core/network/HttpClient';

describe('HttpClient', () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    global.fetch = jest.fn();
    jest.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
    global.fetch = originalFetch;
  });

  test('sends unauthenticated request without body and returns status, ok, text', async () => {
    global.fetch.mockResolvedValue({
      status: 200,
      ok: true,
      text: jest.fn().mockResolvedValue('{"message":"ok"}'),
    });

    const tokenProvider = jest.fn();
    const client = new HttpClient({
      baseUrl: 'http://localhost:8080',
      timeoutMs: 5000,
      tokenProvider,
    });

    const res = await client.request('GET', '/auth/ping');

    expect(res).toEqual({ status: 200, ok: true, text: '{"message":"ok"}' });
    expect(tokenProvider).not.toHaveBeenCalled();
    expect(global.fetch).toHaveBeenCalledWith('http://localhost:8080/auth/ping', {
      method: 'GET',
      headers: { Accept: 'application/json' },
      body: undefined,
      signal: expect.any(AbortSignal),
    });
  });

  test('serializes JSON body and sets Content-Type header', async () => {
    global.fetch.mockResolvedValue({
      status: 200,
      ok: true,
      text: jest.fn().mockResolvedValue('{"token":"jwt"}'),
    });

    const client = new HttpClient({
      baseUrl: 'http://localhost:8080',
      timeoutMs: 5000,
      tokenProvider: jest.fn(),
    });

    await client.request('POST', '/auth/login', {
      body: { email: 'runner@example.com', password: 'Password1' },
    });

    expect(global.fetch).toHaveBeenCalledWith(
      'http://localhost:8080/auth/login',
      expect.objectContaining({
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: 'runner@example.com', password: 'Password1' }),
      }),
    );
    expect(console.log).toHaveBeenCalledWith(
      '[API]',
      '--> POST http://localhost:8080/auth/login',
      '{"email":"runner@example.com","password":"***"}',
    );
    expect(console.log).toHaveBeenCalledWith(
      '[API]',
      expect.stringContaining('<-- 200 POST http://localhost:8080/auth/login'),
      '{"token":"***"}',
    );
  });

  test('adds Bearer Authorization header when authenticated and token exists', async () => {
    global.fetch.mockResolvedValue({
      status: 204,
      ok: true,
      text: jest.fn().mockResolvedValue(''),
    });

    const tokenProvider = jest.fn().mockResolvedValue('secret-jwt');
    const client = new HttpClient({
      baseUrl: 'http://localhost:8080',
      timeoutMs: 5000,
      tokenProvider,
    });

    await client.request('POST', '/auth/logout', { authenticated: true });

    expect(tokenProvider).toHaveBeenCalledTimes(1);
    expect(global.fetch).toHaveBeenCalledWith(
      'http://localhost:8080/auth/logout',
      expect.objectContaining({
        headers: {
          Accept: 'application/json',
          Authorization: 'Bearer secret-jwt',
        },
      }),
    );
  });

  test('omits Authorization header when authenticated but tokenProvider returns null', async () => {
    global.fetch.mockResolvedValue({
      status: 401,
      ok: false,
      text: jest.fn().mockResolvedValue('{"code":"UNAUTHORIZED"}'),
    });

    const client = new HttpClient({
      baseUrl: 'http://localhost:8080',
      timeoutMs: 5000,
      tokenProvider: jest.fn().mockResolvedValue(null),
    });

    await client.request('POST', '/auth/logout', { authenticated: true });

    const [, init] = global.fetch.mock.calls[0];
    expect(init.headers.Authorization).toBeUndefined();
  });

  test('throws AppError with NETWORK code when fetch rejects without abort', async () => {
    global.fetch.mockRejectedValue(new TypeError('Network request failed'));

    const client = new HttpClient({
      baseUrl: 'http://localhost:8080',
      timeoutMs: 5000,
      tokenProvider: jest.fn(),
    });

    await expect(client.request('POST', '/auth/login')).rejects.toMatchObject({
      name: 'AppError',
      code: ErrorCode.NETWORK,
      message: 'Impossible de joindre le serveur (http://localhost:8080).',
    });
  });

  test('throws AppError with TIMEOUT code when request exceeds timeoutMs', async () => {
    jest.useFakeTimers();

    global.fetch.mockImplementation(
      (_url, { signal }) =>
        new Promise((_resolve, reject) => {
          signal.addEventListener('abort', () => {
            reject(new Error('Aborted'));
          });
        }),
    );

    const client = new HttpClient({
      baseUrl: 'http://localhost:8080',
      timeoutMs: 1000,
      tokenProvider: jest.fn(),
    });

    const promise = client.request('POST', '/auth/login');
    jest.advanceTimersByTime(1000);

    await expect(promise).rejects.toBeInstanceOf(AppError);
    await expect(promise).rejects.toMatchObject({
      code: ErrorCode.TIMEOUT,
      message: 'Le serveur met trop de temps à répondre (http://localhost:8080).',
    });
  });
});
