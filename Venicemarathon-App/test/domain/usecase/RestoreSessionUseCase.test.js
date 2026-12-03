import RestoreSessionUseCase from '../../../domain/usecase/auth/RestoreSessionUseCase';

describe('RestoreSessionUseCase', () => {
  const makeRepo = () => ({
    getSession: jest.fn(),
    clearSession: jest.fn().mockResolvedValue(undefined),
  });

  test('returns null when no stored session exists', async () => {
    const repo = makeRepo();
    repo.getSession.mockResolvedValue(null);

    const useCase = new RestoreSessionUseCase(repo);
    const result = await useCase.execute();

    expect(result).toBeNull();
    expect(repo.clearSession).not.toHaveBeenCalled();
  });

  test('returns active session without clearing it', async () => {
    const repo = makeRepo();
    const activeSession = {
      token: 'jwt-valid',
      expiresAt: new Date(Date.now() + 60_000),
      user: { id: 1, email: 'runner@venice.it' },
    };
    repo.getSession.mockResolvedValue(activeSession);

    const useCase = new RestoreSessionUseCase(repo);
    const result = await useCase.execute();

    expect(result).toBe(activeSession);
    expect(repo.clearSession).not.toHaveBeenCalled();
  });

  test('clears expired session and returns null', async () => {
    const repo = makeRepo();
    const expiredSession = {
      token: 'jwt-expired',
      expiresAt: new Date(Date.now() - 60_000),
      user: { id: 1, email: 'runner@venice.it' },
    };
    repo.getSession.mockResolvedValue(expiredSession);

    const useCase = new RestoreSessionUseCase(repo);
    const result = await useCase.execute();

    expect(result).toBeNull();
    expect(repo.clearSession).toHaveBeenCalledTimes(1);
  });
});
