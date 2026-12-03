import AuthRemoteDataSourceImpl from '../../data/datasource/AuthRemoteDataSourceImpl';

describe('AuthRemoteDataSourceImpl', () => {
  test('executes all auth API calls through ApiCallHandler', async () => {
    const api = {
      register: jest.fn().mockResolvedValue('reg-res'),
      login: jest.fn().mockResolvedValue('login-res'),
      logout: jest.fn().mockResolvedValue('logout-res'),
      forgotPassword: jest.fn().mockResolvedValue('forgot-res'),
      resetPassword: jest.fn().mockResolvedValue('reset-res'),
      changePassword: jest.fn().mockResolvedValue('change-res'),
    };
    const handler = {
      execute: jest.fn((fn) => fn()),
    };
    const ds = new AuthRemoteDataSourceImpl(api, handler);

    await expect(ds.register({ email: 'a@b.com' })).resolves.toBe('reg-res');
    await expect(ds.login({ email: 'a@b.com' })).resolves.toBe('login-res');
    await expect(ds.logout()).resolves.toBe('logout-res');
    await expect(ds.forgotPassword({ email: 'a@b.com' })).resolves.toBe('forgot-res');
    await expect(ds.resetPassword({ token: 't' })).resolves.toBe('reset-res');
    await expect(ds.changePassword({ currentPassword: '1' })).resolves.toBe('change-res');

    expect(handler.execute).toHaveBeenCalledTimes(6);
    expect(api.register).toHaveBeenCalledWith({ email: 'a@b.com' });
    expect(api.login).toHaveBeenCalledWith({ email: 'a@b.com' });
    expect(api.logout).toHaveBeenCalledTimes(1);
    expect(api.forgotPassword).toHaveBeenCalledWith({ email: 'a@b.com' });
    expect(api.resetPassword).toHaveBeenCalledWith({ token: 't' });
    expect(api.changePassword).toHaveBeenCalledWith({ currentPassword: '1' });
  });
});
