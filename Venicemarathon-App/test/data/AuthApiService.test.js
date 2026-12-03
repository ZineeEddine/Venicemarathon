import AuthApiService from '../../data/remote/AuthApiService';
import { AUTH_ENDPOINTS } from '../../data/remote/endpoints';

describe('AuthApiService', () => {
  const makeHttp = () => ({
    request: jest.fn().mockResolvedValue({ status: 200, ok: true, text: '{}' }),
  });

  test('register posts to /auth/register without authenticated flag', async () => {
    const http = makeHttp();
    const service = new AuthApiService(http);
    const body = { email: 'a@b.com', password: 'Password1', displayName: 'Marco' };

    await service.register(body);

    expect(http.request).toHaveBeenCalledWith('POST', AUTH_ENDPOINTS.register, { body });
  });

  test('login posts to /auth/login without authenticated flag', async () => {
    const http = makeHttp();
    const service = new AuthApiService(http);
    const body = { email: 'a@b.com', password: 'Password1' };

    await service.login(body);

    expect(http.request).toHaveBeenCalledWith('POST', AUTH_ENDPOINTS.login, { body });
  });

  test('logout posts to /auth/logout with authenticated: true', async () => {
    const http = makeHttp();
    const service = new AuthApiService(http);

    await service.logout();

    expect(http.request).toHaveBeenCalledWith('POST', AUTH_ENDPOINTS.logout, {
      authenticated: true,
    });
  });

  test('forgotPassword posts to /auth/forgot-password', async () => {
    const http = makeHttp();
    const service = new AuthApiService(http);
    const body = { email: 'a@b.com' };

    await service.forgotPassword(body);

    expect(http.request).toHaveBeenCalledWith('POST', AUTH_ENDPOINTS.forgotPassword, { body });
  });

  test('resetPassword posts to /auth/reset-password', async () => {
    const http = makeHttp();
    const service = new AuthApiService(http);
    const body = { token: 'code', newPassword: 'Password2' };

    await service.resetPassword(body);

    expect(http.request).toHaveBeenCalledWith('POST', AUTH_ENDPOINTS.resetPassword, { body });
  });

  test('changePassword posts to /auth/change-password with authenticated: true', async () => {
    const http = makeHttp();
    const service = new AuthApiService(http);
    const body = { currentPassword: 'Password1', newPassword: 'Password2' };

    await service.changePassword(body);

    expect(http.request).toHaveBeenCalledWith('POST', AUTH_ENDPOINTS.changePassword, {
      body,
      authenticated: true,
    });
  });
});
