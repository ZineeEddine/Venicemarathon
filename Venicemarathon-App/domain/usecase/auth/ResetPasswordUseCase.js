import { checkNewPassword, validate } from '../../validation/authRules';

export default class ResetPasswordUseCase {
  constructor(authRepository) {
    this.repository = authRepository;
  }

  async execute({ token, newPassword, confirmation }) {
    const cleanToken = token.trim();
    validate((check) => {
      check(cleanToken.length > 0 && cleanToken.length <= 200, 'token', 'Code de réinitialisation invalide.');
      checkNewPassword(check, newPassword, 'newPassword');
      check(newPassword === confirmation, 'confirmation', 'La confirmation ne correspond pas.');
    });
    return this.repository.resetPassword({ token: cleanToken, newPassword });
  }
}
