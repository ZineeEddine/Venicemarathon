import AuthRepositoryImpl from '../../data/repository/AuthRepositoryImpl';

describe('AuthRepositoryImpl', () => {
  const makeDeps = () => ({
    remote: {
      register: jest.fn(),
      login: jest.fn(),
      logout: jest.fn(),
      forgotPassword: jest.fn(),
      resetPassword: jest.fn(),
      changePassword: jest.fn(),
    },
    local: {
      save: jest.fn().mockResolvedValue(undefined),
      read: jest.fn(),
      clear: jest.fn().mockResolvedValue(undefined),
    },
  });

  test('register sends RegisterRequest DTO and maps response.user to domain User', async () => {
    const { remote, local } = makeDeps();
    remote.register.mockResolvedValue({
      user: {
        id: 1,
        email: 'marco@venice.it',
        displayName: 'Marco',
        lastLoginAt: null,
        createdAt: '2026-04-01T10:00:00.000000Z',
      },
    });

    const repo = new AuthRepositoryImpl(remote, local);
    const user = await repo.register({
      email: 'marco@venice.it',
      password: 'Password1',
      displayName: 'Marco',
    });

    expect(remote.register).toHaveBeenCalledWith({
      email: 'marco@venice.it',
      password: 'Password1',
      displayName: 'Marco',
    });
    expect(user).toEqual({
      id: 1,
      email: 'marco@venice.it',
      displayName: 'Marco',
      lastLoginAt: null,
      createdAt: new Date('2026-04-01T10:00:00.000Z'),
    });
    expect(local.save).not.toHaveBeenCalled();
  });

  test('login maps session, persists stored session locally, and returns domain Session', async () => {
    const { remote, local } = makeDeps();
    remote.login.mockResolvedValue({
      token: 'jwt-123',
      expiresAt: '2026-05-01T00:00:00.123456Z',
      user: {
        id: 1,
        email: 'marco@venice.it',
        displayName: 'Marco',
        lastLoginAt: '2026-04-10T08:00:00.000Z',
        createdAt: '2026-04-01T10:00:00.000Z',
      },
    });

    const repo = new AuthRepositoryImpl(remote, local);
    const session = await repo.login({ email: 'marco@venice.it', password: 'Password1' });

    expect(remote.login).toHaveBeenCalledWith({
      email: 'marco@venice.it',
      password: 'Password1',
    });
    expect(local.save).toHaveBeenCalledWith({
      token: 'jwt-123',
      expiresAt: '2026-05-01T00:00:00.123Z',
      user: {
        id: 1,
        email: 'marco@venice.it',
        displayName: 'Marco',
        lastLoginAt: '2026-04-10T08:00:00.000Z',
        createdAt: '2026-04-01T10:00:00.000Z',
      },
    });
    expect(session.token).toBe('jwt-123');
    expect(session.expiresAt).toEqual(new Date('2026-05-01T00:00:00.123Z'));
  });

  test('logout clears local session even when remote.logout rejects', async () => {
    const { remote, local } = makeDeps();
    remote.logout.mockRejectedValue(new Error('Offline'));

    const repo = new AuthRepositoryImpl(remote, local);

    await expect(repo.logout()).rejects.toThrow('Offline');
    expect(remote.logout).toHaveBeenCalledTimes(1);
    expect(local.clear).toHaveBeenCalledTimes(1);
  });

  test('logout revokes remote session and clears local session on success', async () => {
    const { remote, local } = makeDeps();
    remote.logout.mockResolvedValue({ message: 'Déconnecté' });

    const repo = new AuthRepositoryImpl(remote, local);
    await repo.logout();

    expect(remote.logout).toHaveBeenCalledTimes(1);
    expect(local.clear).toHaveBeenCalledTimes(1);
  });

  test('forgotPassword returns message from remote', async () => {
    const { remote, local } = makeDeps();
    remote.forgotPassword.mockResolvedValue({ message: 'Email envoyé.' });

    const repo = new AuthRepositoryImpl(remote, local);
    const message = await repo.forgotPassword({ email: 'marco@venice.it' });

    expect(remote.forgotPassword).toHaveBeenCalledWith({ email: 'marco@venice.it' });
    expect(message).toBe('Email envoyé.');
  });

  test('resetPassword clears local session and returns message', async () => {
    const { remote, local } = makeDeps();
    remote.resetPassword.mockResolvedValue({ message: 'Mot de passe réinitialisé.' });

    const repo = new AuthRepositoryImpl(remote, local);
    const message = await repo.resetPassword({ token: 'abc', newPassword: 'NewPassword1' });

    expect(remote.resetPassword).toHaveBeenCalledWith({
      token: 'abc',
      newPassword: 'NewPassword1',
    });
    expect(local.clear).toHaveBeenCalledTimes(1);
    expect(message).toBe('Mot de passe réinitialisé.');
  });

  test('changePassword sends request and returns message', async () => {
    const { remote, local } = makeDeps();
    remote.changePassword.mockResolvedValue({ message: 'Mot de passe modifié.' });

    const repo = new AuthRepositoryImpl(remote, local);
    const message = await repo.changePassword({
      currentPassword: 'Password1',
      newPassword: 'Password2',
    });

    expect(remote.changePassword).toHaveBeenCalledWith({
      currentPassword: 'Password1',
      newPassword: 'Password2',
    });
    expect(message).toBe('Mot de passe modifié.');
  });

  test('getSession returns null when empty or maps stored session to domain Session', async () => {
    const { remote, local } = makeDeps();
    const repo = new AuthRepositoryImpl(remote, local);

    local.read.mockResolvedValueOnce(null);
    await expect(repo.getSession()).resolves.toBeNull();

    local.read.mockResolvedValueOnce({
      token: 'jwt-stored',
      expiresAt: '2026-05-01T00:00:00.000Z',
      user: {
        id: 2,
        email: 'elena@venice.it',
        displayName: 'Elena',
        lastLoginAt: null,
        createdAt: '2026-04-01T10:00:00.000Z',
      },
    });
    const session = await repo.getSession();
    expect(session.token).toBe('jwt-stored');
    expect(session.expiresAt).toBeInstanceOf(Date);
    expect(session.user.createdAt).toBeInstanceOf(Date);
  });

  test('clearSession clears local storage', async () => {
    const { remote, local } = makeDeps();
    const repo = new AuthRepositoryImpl(remote, local);

    await repo.clearSession();

    expect(local.clear).toHaveBeenCalledTimes(1);
  });
});
