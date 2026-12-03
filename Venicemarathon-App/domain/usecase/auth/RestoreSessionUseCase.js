import { isSessionActive } from '../../model/Session';

/** Au démarrage : reconnecte l'utilisateur si sa session n'est pas expirée. */
export default class RestoreSessionUseCase {
  constructor(authRepository) {
    this.repository = authRepository;
  }

  async execute() {
    const session = await this.repository.getSession();
    if (!session) return null;
    if (isSessionActive(session)) return session;
    await this.repository.clearSession();
    return null;
  }
}
