import { AppError, ErrorCode } from '../../../core/error/AppError';
import LoginUseCase from '../../../domain/usecase/auth/LoginUseCase';

describe('LoginUseCase', () => {
  const makeRepo = () => ({
    login: jest.fn(),
  });

  test('normalizes email, validates, and delegates to repository.login', async () => {
    const repo = makeRepo();
    const expectedSession = { token: 'jwt', expiresAt: new Date(), user: { id: 1 } };
    repo.login.mockResolvedValue(expectedSession);

    const useCase = new LoginUseCase(repo);
    const result = await useCase.execute({
      email: '  Runner@Venice.IT ',
      password: 'Password1',
    });

    expect(repo.login).toHaveBeenCalledWith({
      email: 'runner@venice.it',
      password: 'Password1',
    });
    expect(result).toBe(expectedSession);
  });

  test('throws VALIDATION AppError when email is invalid and password is empty without calling repository', async () => {
    const repo = makeRepo();
    const useCase = new LoginUseCase(repo);

    await expect(useCase.execute({ email: 'bad-email', password: '' })).rejects.toMatchObject({
      name: 'AppError',
      code: ErrorCode.VALIDATION,
      details: [
        { field: 'email', message: 'Email invalide.' },
        { field: 'password', message: 'Mot de passe obligatoire.' },
      ],
    });
    expect(repo.login).not.toHaveBeenCalled();
  });

  test('propagates repository errors (e.g. INVALID_CREDENTIALS)', async () => {
    const repo = makeRepo();
    const apiError = new AppError({
      code: ErrorCode.INVALID_CREDENTIALS,
      message: 'Email ou mot de passe incorrect.',
      status: 401,
    });
    repo.login.mockRejectedValue(apiError);

    const useCase = new LoginUseCase(repo);

    await expect(
      useCase.execute({ email: 'runner@venice.it', password: 'WrongPassword1' }),
    ).rejects.toBe(apiError);
  });
});
