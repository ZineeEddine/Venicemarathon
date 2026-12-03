/** Contrat de la source distante (JS n'a pas d'interface : classe de base). */
export default class AuthRemoteDataSource {
  async register(request) { throw new Error('register non implémenté'); }
  async login(request) { throw new Error('login non implémenté'); }
  async logout() { throw new Error('logout non implémenté'); }
  async forgotPassword(request) { throw new Error('forgotPassword non implémenté'); }
  async resetPassword(request) { throw new Error('resetPassword non implémenté'); }
  async changePassword(request) { throw new Error('changePassword non implémenté'); }
}
