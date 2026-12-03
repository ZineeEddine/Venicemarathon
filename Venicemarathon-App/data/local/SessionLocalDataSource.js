/** Contrat du stockage local de la session. */
export default class SessionLocalDataSource {
  async save(storedSession) { throw new Error('save non implémenté'); }
  async read() { throw new Error('read non implémenté'); }
  async clear() { throw new Error('clear non implémenté'); }
}
