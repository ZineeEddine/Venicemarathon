/** Contrat vu par le domaine : les UseCases ne connaissent que lui. */
export default class AuthRepository {
  async register({ email, password, displayName }) { throw new Error('register non implémenté'); }
  async login({ email, password }) { throw new Error('login non implémenté'); }
  async logout() { throw new Error('logout non implémenté'); }
  async forgotPassword({ email }) { throw new Error('forgotPassword non implémenté'); }
  async resetPassword({ token, newPassword }) { throw new Error('resetPassword non implémenté'); }
  async changePassword({ currentPassword, newPassword }) { throw new Error('changePassword non implémenté'); }
  async getSession() { throw new Error('getSession non implémenté'); }
  async clearSession() { throw new Error('clearSession non implémenté'); }
}
