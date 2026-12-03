import LogoutUseCase from '../../../domain/usecase/auth/LogoutUseCase';

describe('LogoutUseCase', () => {
  test('calls repository.logout', async () => {
    const repo = { logout: jest.fn().mockResolvedValue(undefined) };
    const useCase = new LogoutUseCase(repo);

    await expect(useCase.execute()).resolves.toBeUndefined();
    expect(repo.logout).toHaveBeenCalledTimes(1);
  });

  test('swallows errors when repository.logout throws so user is still logged out locally', async () => {
    const repo = { logout: jest.fn().mockRejectedValue(new Error('Network down')) };
    const useCase = new LogoutUseCase(repo);

    await expect(useCase.execute()).resolves.toBeUndefined();
    expect(repo.logout).toHaveBeenCalledTimes(1);
  });
});
