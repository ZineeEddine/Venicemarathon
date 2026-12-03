import { AppError, ErrorCode } from '../../../core/error/AppError';
import RegisterUseCase from '../../../domain/usecase/auth/RegisterUseCase';

describe('RegisterUseCase', () => {
  const makeRepo = () => ({
    register: jest.fn(),
  });

  test('normalizes email, trims displayName, validates, and delegates to repository.register', async () => {
    const repo = makeRepo();
    const createdUser = { id: 1, email: 'runner@venice.it', displayName: 'Marco Polo' };
    repo.register.mockResolvedValue(createdUser);

    const useCase = new RegisterUseCase(repo);
    const result = await useCase.execute({
      email: '  Runner@Venice.IT ',
      password: 'Password1',
      displayName: '  Marco Polo  ',
    });

    expect(repo.register).toHaveBeenCalledWith({
      email: 'runner@venice.it',
      password: 'Password1',
      displayName: 'Marco Polo',
    });
    expect(result).toBe(createdUser);
  });

  test('rejects empty displayName after trimming', async () => {
    const repo = makeRepo();
    const useCase = new RegisterUseCase(repo);

    await expect(
      useCase.execute({ email: 'runner@venice.it', password: 'Password1', displayName: '   ' }),
    ).rejects.toMatchObject({
      code: ErrorCode.VALIDATION,
      details: [{ field: 'displayName', message: 'Nom obligatoire.' }],
    });
    expect(repo.register).not.toHaveBeenCalled();
  });

  test('rejects displayName longer than 50 characters', async () => {
    const repo = makeRepo();
    const useCase = new RegisterUseCase(repo);

    await expect(
      useCase.execute({
        email: 'runner@venice.it',
        password: 'Password1',
        displayName: 'A'.repeat(51),
      }),
    ).rejects.toMatchObject({
      code: ErrorCode.VALIDATION,
      details: [{ field: 'displayName', message: 'Nom : 50 caractères maximum.' }],
    });
    expect(repo.register).not.toHaveBeenCalled();
  });

  test('rejects weak password and invalid email simultaneously', async () => {
    const repo = makeRepo();
    const useCase = new RegisterUseCase(repo);

    await expect(
      useCase.execute({ email: 'invalid', password: 'short', displayName: 'Marco' }),
    ).rejects.toMatchObject({
      code: ErrorCode.VALIDATION,
      details: [
        { field: 'email', message: 'Email invalide.' },
        { field: 'password', message: 'Mot de passe : 8 caractères minimum.' },
        { field: 'password', message: 'Mot de passe : au moins une lettre et un chiffre.' },
      ],
    });
    expect(repo.register).not.toHaveBeenCalled();
  });

  test('propagates repository errors (e.g. EMAIL_ALREADY_USED)', async () => {
    const repo = makeRepo();
    const error = new AppError({
      code: ErrorCode.EMAIL_ALREADY_USED,
      message: 'Email déjà utilisé.',
      status: 409,
    });
    repo.register.mockRejectedValue(error);

    const useCase = new RegisterUseCase(repo);

    await expect(
      useCase.execute({ email: 'runner@venice.it', password: 'Password1', displayName: 'Marco' }),
    ).rejects.toBe(error);
  });
});
