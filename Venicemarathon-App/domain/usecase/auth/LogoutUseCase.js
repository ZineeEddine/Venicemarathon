export default class LogoutUseCase {
  constructor(authRepository) {
    this.repository = authRepository;
  }

  async execute() {
    try {
      await this.repository.logout();
    } catch {
      // La session locale est déjà effacée par le repository.
    }
  }
}
