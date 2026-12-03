import { checkEmail, normalizeEmail, validate } from '../../validation/authRules';

export default class LoginUseCase {
  constructor(authRepository) {
    this.repository = authRepository;
  }

  async execute({ email, password }) {
    const cleanEmail = normalizeEmail(email);
    validate((check) => {
      checkEmail(check, cleanEmail);
      check(password.length > 0, 'password', 'Mot de passe obligatoire.');
    });
    return this.repository.login({ email: cleanEmail, password });
  }
}
