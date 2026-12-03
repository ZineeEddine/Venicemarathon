import { ErrorCode } from '../../../core/error/AppError';
import ChangePasswordUseCase from '../../../domain/usecase/auth/ChangePasswordUseCase';
import ForgotPasswordUseCase from '../../../domain/usecase/auth/ForgotPasswordUseCase';
import ResetPasswordUseCase from '../../../domain/usecase/auth/ResetPasswordUseCase';

describe('ForgotPasswordUseCase', () => {
  test('normalizes email and calls repository.forgotPassword', async () => {
    const repo = { forgotPassword: jest.fn().mockResolvedValue('Email envoyé.') };
    const useCase = new ForgotPasswordUseCase(repo);

    const msg = await useCase.execute({ email: '  Marco@Venice.IT ' });

    expect(repo.forgotPassword).toHaveBeenCalledWith({ email: 'marco@venice.it' });
    expect(msg).toBe('Email envoyé.');
  });

  test('rejects invalid email without calling repository', async () => {
    const repo = { forgotPassword: jest.fn() };
    const useCase = new ForgotPasswordUseCase(repo);

    await expect(useCase.execute({ email: 'not-an-email' })).rejects.toMatchObject({
      code: ErrorCode.VALIDATION,
      details: [{ field: 'email', message: 'Email invalide.' }],
    });
    expect(repo.forgotPassword).not.toHaveBeenCalled();
  });
});

describe('ResetPasswordUseCase', () => {
  test('trims token, validates password & confirmation, and delegates without confirmation', async () => {
    const repo = { resetPassword: jest.fn().mockResolvedValue('Mot de passe réinitialisé.') };
    const useCase = new ResetPasswordUseCase(repo);

    const msg = await useCase.execute({
      token: '  reset-code-123  ',
      newPassword: 'NewPassword1',
      confirmation: 'NewPassword1',
    });

    expect(repo.resetPassword).toHaveBeenCalledWith({
      token: 'reset-code-123',
      newPassword: 'NewPassword1',
    });
    expect(msg).toBe('Mot de passe réinitialisé.');
  });

  test('rejects empty or too-long token and confirmation mismatch', async () => {
    const repo = { resetPassword: jest.fn() };
    const useCase = new ResetPasswordUseCase(repo);

    await expect(
      useCase.execute({
        token: '   ',
        newPassword: 'NewPassword1',
        confirmation: 'Different1',
      }),
    ).rejects.toMatchObject({
      code: ErrorCode.VALIDATION,
      details: [
        { field: 'token', message: 'Code de réinitialisation invalide.' },
        { field: 'confirmation', message: 'La confirmation ne correspond pas.' },
      ],
    });

    await expect(
      useCase.execute({
        token: 'a'.repeat(201),
        newPassword: 'NewPassword1',
        confirmation: 'NewPassword1',
      }),
    ).rejects.toMatchObject({
      code: ErrorCode.VALIDATION,
      details: [{ field: 'token', message: 'Code de réinitialisation invalide.' }],
    });
    expect(repo.resetPassword).not.toHaveBeenCalled();
  });
});

describe('ChangePasswordUseCase', () => {
  test('validates fields and delegates without confirmation', async () => {
    const repo = { changePassword: jest.fn().mockResolvedValue('Mot de passe modifié.') };
    const useCase = new ChangePasswordUseCase(repo);

    const msg = await useCase.execute({
      currentPassword: 'OldPassword1',
      newPassword: 'NewPassword2',
      confirmation: 'NewPassword2',
    });

    expect(repo.changePassword).toHaveBeenCalledWith({
      currentPassword: 'OldPassword1',
      newPassword: 'NewPassword2',
    });
    expect(msg).toBe('Mot de passe modifié.');
  });

  test('rejects empty currentPassword, reuse of same password, and confirmation mismatch', async () => {
    const repo = { changePassword: jest.fn() };
    const useCase = new ChangePasswordUseCase(repo);

    await expect(
      useCase.execute({
        currentPassword: '',
        newPassword: 'NewPassword2',
        confirmation: 'NewPassword2',
      }),
    ).rejects.toMatchObject({
      code: ErrorCode.VALIDATION,
      details: [{ field: 'currentPassword', message: 'Mot de passe actuel obligatoire.' }],
    });

    await expect(
      useCase.execute({
        currentPassword: 'SamePassword1',
        newPassword: 'SamePassword1',
        confirmation: 'Mismatch1',
      }),
    ).rejects.toMatchObject({
      code: ErrorCode.VALIDATION,
      details: [
        {
          field: 'newPassword',
          message: "Le nouveau mot de passe doit être différent de l'actuel.",
        },
        { field: 'confirmation', message: 'La confirmation ne correspond pas.' },
      ],
    });
    expect(repo.changePassword).not.toHaveBeenCalled();
  });
});
