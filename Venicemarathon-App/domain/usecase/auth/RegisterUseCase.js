import { checkEmail, checkNewPassword, normalizeEmail, validate } from '../../validation/authRules';

export default class RegisterUseCase {
  constructor(authRepository) {
    this.repository = authRepository;
  }

  async execute({ email, password, displayName }) {
    const params = { email: normalizeEmail(email), password, displayName: displayName.trim() };
    validate((check) => {
      check(params.displayName.length > 0, 'displayName', 'Nom obligatoire.');
      check(params.displayName.length <= 50, 'displayName', 'Nom : 50 caractères maximum.');
      checkEmail(check, params.email);
      checkNewPassword(check, password);
    });
    return this.repository.register(params);
  }
}
