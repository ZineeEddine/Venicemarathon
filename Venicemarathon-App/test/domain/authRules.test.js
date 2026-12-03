import { AppError, ErrorCode } from '../../core/error/AppError';
import {
  checkEmail,
  checkNewPassword,
  normalizeEmail,
  validate,
} from '../../domain/validation/authRules';

describe('authRules', () => {
  test('normalizeEmail trims whitespace and converts to lowercase', () => {
    expect(normalizeEmail('  Runner.User@Example.COM \n')).toBe('runner.user@example.com');
  });

  test('validate passes when all checks succeed and collects all errors when failing', () => {
    expect(() =>
      validate((check) => {
        check(true, 'email', 'Email invalide.');
      }),
    ).not.toThrow();

    try {
      validate((check) => {
        check(false, 'email', 'Email invalide.');
        check(false, 'password', 'Mot de passe obligatoire.');
      });
      throw new Error('Expected validate to throw');
    } catch (err) {
      expect(err).toBeInstanceOf(AppError);
      expect(err.code).toBe(ErrorCode.VALIDATION);
      expect(err.message).toBe('Requête invalide');
      expect(err.details).toEqual([
        { field: 'email', message: 'Email invalide.' },
        { field: 'password', message: 'Mot de passe obligatoire.' },
      ]);
    }
  });

  describe('checkEmail', () => {
    test('accepts valid emails up to 254 chars', () => {
      expect(() =>
        validate((check) => checkEmail(check, 'marco.polo@venice.it')),
      ).not.toThrow();
    });

    test('rejects invalid email formats and emails exceeding 254 chars', () => {
      const tooLong = `${'a'.repeat(245)}@test.com`; // 254 chars
      const overLimit = `${'a'.repeat(246)}@test.com`; // 255 chars

      expect(() => validate((check) => checkEmail(check, tooLong))).not.toThrow();

      for (const invalid of ['', 'plain', 'a@b', '@example.com', 'a b@example.com', overLimit]) {
        expect(() => validate((check) => checkEmail(check, invalid))).toThrow(AppError);
      }
    });
  });

  describe('checkNewPassword', () => {
    test('accepts valid passwords including Unicode letters and digits', () => {
      expect(() =>
        validate((check) => checkNewPassword(check, 'Venise2026')),
      ).not.toThrow();
      expect(() =>
        validate((check) => checkNewPassword(check, 'éàùîô123')),
      ).not.toThrow();
    });

    test('rejects password shorter than 8 characters', () => {
      expect(() =>
        validate((check) => checkNewPassword(check, 'Abc1234')),
      ).toThrow(AppError);
    });

    test('rejects password exceeding 72 UTF-8 bytes even if character length <= 72', () => {
      // 'é' is 2 bytes in UTF-8: 36 * 2 + 2 = 74 bytes, length = 38 chars
      const multiByteOver72 = `${'é'.repeat(36)}a1`;
      expect(() =>
        validate((check) => checkNewPassword(check, multiByteOver72, 'newPassword')),
      ).toThrow(
        expect.objectContaining({
          code: ErrorCode.VALIDATION,
          details: [
            {
              field: 'newPassword',
              message: 'Mot de passe : 72 octets maximum.',
            },
          ],
        }),
      );
    });

    test('rejects password missing a letter or missing a digit', () => {
      expect(() =>
        validate((check) => checkNewPassword(check, '12345678')),
      ).toThrow(AppError);
      expect(() =>
        validate((check) => checkNewPassword(check, 'abcdefgh')),
      ).toThrow(AppError);
    });
  });
});
