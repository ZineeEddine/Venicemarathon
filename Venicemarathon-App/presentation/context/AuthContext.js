import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Alert } from 'react-native';

import { authUseCases, onSessionExpired } from '../../di/container';

const AuthContext = createContext(null);

/** État global : qui est connecté. La navigation en découle. */
export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [restoring, setRestoring] = useState(true);

  useEffect(() => {
    const unsubscribe = onSessionExpired(() => {
      setSession(null);
      Alert.alert('Session expirée', 'Reconnecte-toi.');
    });

    authUseCases.restoreSession
      .execute()
      .then(setSession)
      .catch(() => setSession(null))
      .finally(() => setRestoring(false));

    return unsubscribe;
  }, []);

  const login = useCallback(async (params) => {
    setSession(await authUseCases.login.execute(params));
  }, []);

  const logout = useCallback(async () => {
    await authUseCases.logout.execute();
    setSession(null);
  }, []);

  const value = useMemo(
    () => ({ session, user: session?.user ?? null, restoring, login, logout }),
    [session, restoring, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
