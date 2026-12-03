import * as SecureStore from 'expo-secure-store';
import SessionLocalDataSourceImpl from '../../data/local/SessionLocalDataSourceImpl';

describe('SessionLocalDataSourceImpl', () => {
  const STORAGE_KEY = 'venicemarathon.session';

  test('save serializes stored session into SecureStore', async () => {
    const ds = new SessionLocalDataSourceImpl();
    const session = { token: 'jwt', expiresAt: '2026-05-01T00:00:00.000Z' };

    await ds.save(session);

    expect(SecureStore.setItemAsync).toHaveBeenCalledWith(STORAGE_KEY, JSON.stringify(session));
  });

  test('read parses valid stored session JSON and returns null when empty', async () => {
    const ds = new SessionLocalDataSourceImpl();
    const stored = { token: 'jwt', expiresAt: '2026-05-01T00:00:00.000Z' };

    SecureStore.getItemAsync.mockResolvedValueOnce(JSON.stringify(stored));
    await expect(ds.read()).resolves.toEqual(stored);

    SecureStore.getItemAsync.mockResolvedValueOnce(null);
    await expect(ds.read()).resolves.toBeNull();
  });

  test('read clears corrupted storage and returns null on JSON parse or SecureStore error', async () => {
    const ds = new SessionLocalDataSourceImpl();
    SecureStore.getItemAsync.mockResolvedValueOnce('{corrupted-json');

    await expect(ds.read()).resolves.toBeNull();
    expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith(STORAGE_KEY);
  });

  test('clear deletes the session key from SecureStore', async () => {
    const ds = new SessionLocalDataSourceImpl();

    await ds.clear();

    expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith(STORAGE_KEY);
  });
});
