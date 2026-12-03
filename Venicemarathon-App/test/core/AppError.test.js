import { AppError, ErrorCode, toUserMessage } from '../../core/error/AppError';

describe('AppError & toUserMessage', () => {
  test('constructs AppError with default status and details', () => {
    const error = new AppError({
      code: ErrorCode.INVALID_CREDENTIALS,
      message: 'Identifiants invalides.',
    });

    expect(error).toBeInstanceOf(Error);
    expect(error).toBeInstanceOf(AppError);
    expect(error.name).toBe('AppError');
    expect(error.code).toBe(ErrorCode.INVALID_CREDENTIALS);
    expect(error.message).toBe('Identifiants invalides.');
    expect(error.status).toBeNull();
    expect(error.details).toEqual([]);
  });

  test('toUserMessage returns generic message for non-AppError', () => {
    expect(toUserMessage(new Error('boom'))).toBe('Une erreur inattendue est survenue.');
    expect(toUserMessage('boom')).toBe('Une erreur inattendue est survenue.');
    expect(toUserMessage(null)).toBe('Une erreur inattendue est survenue.');
  });

  test('toUserMessage joins detail messages when details are present', () => {
    const error = new AppError({
      code: ErrorCode.VALIDATION,
      message: 'Requête invalide',
      status: 400,
      details: [
        { field: 'email', message: 'Email invalide.' },
        { field: 'password', message: 'Mot de passe obligatoire.' },
      ],
    });

    expect(toUserMessage(error)).toBe('Email invalide.\nMot de passe obligatoire.');
  });

  test('toUserMessage returns error.message when details are empty', () => {
    const error = new AppError({
      code: ErrorCode.NETWORK,
      message: 'Impossible de joindre le serveur.',
    });

    expect(toUserMessage(error)).toBe('Impossible de joindre le serveur.');
  });
});
