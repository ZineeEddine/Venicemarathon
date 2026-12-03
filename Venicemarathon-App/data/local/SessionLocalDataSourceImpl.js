import * as SecureStore from 'expo-secure-store';
import SessionLocalDataSource from './SessionLocalDataSource';

const KEY = 'venicemarathon.session';

/** Le JWT est stocké chiffré (Keystore Android / Keychain iOS). */
export default class SessionLocalDataSourceImpl extends SessionLocalDataSource {
  async save(storedSession) {
    await SecureStore.setItemAsync(KEY, JSON.stringify(storedSession));
  }

  async read() {
    try {
      const raw = await SecureStore.getItemAsync(KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      await this.clear(); // donnée illisible : on repart de zéro
      return null;
    }
  }

  async clear() {
    await SecureStore.deleteItemAsync(KEY);
  }
}
