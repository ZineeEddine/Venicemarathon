import { checkEmail, normalizeEmail, validate } from '../../validation/authRules';

export default class ForgotPasswordUseCase {
  constructor(authRepository) {
    this.repository = authRepository;
  }

  async execute({ email }) {
    const cleanEmail = normalizeEmail(email);
    validate((check) => checkEmail(check, cleanEmail));
    return this.repository.forgotPassword({ email: cleanEmail });
  }
}
