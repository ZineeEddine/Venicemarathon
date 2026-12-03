import { checkNewPassword, validate } from '../../validation/authRules';

export default class ChangePasswordUseCase {
  constructor(authRepository) {
    this.repository = authRepository;
  }

  async execute({ currentPassword, newPassword, confirmation }) {
    validate((check) => {
      check(currentPassword.length > 0, 'currentPassword', 'Mot de passe actuel obligatoire.');
      checkNewPassword(check, newPassword, 'newPassword');
      check(newPassword !== currentPassword, 'newPassword', "Le nouveau mot de passe doit être différent de l'actuel.");
      check(newPassword === confirmation, 'confirmation', 'La confirmation ne correspond pas.');
    });
    return this.repository.changePassword({ currentPassword, newPassword });
  }
}
