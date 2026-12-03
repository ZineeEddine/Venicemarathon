import React from 'react';
import { Alert, Text, TouchableOpacity, View } from 'react-native';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { AuthProvider, useAuth } from '../../presentation/context/AuthContext';
import { authUseCases, onSessionExpired } from '../../di/container';

let expiredCallback = null;
const mockUnsubscribe = jest.fn();

jest.mock('../../di/container', () => ({
  authUseCases: {
    restoreSession: { execute: jest.fn() },
    login: { execute: jest.fn() },
    logout: { execute: jest.fn() },
  },
  onSessionExpired: jest.fn((cb) => {
    expiredCallback = cb;
    return mockUnsubscribe;
  }),
}));

function TestConsumer() {
  const { session, user, restoring, login, logout } = useAuth();
  return (
    <View>
      <Text testID="restoring">{String(restoring)}</Text>
      <Text testID="email">{user ? user.email : 'none'}</Text>
      <Text testID="token">{session ? session.token : 'none'}</Text>
      <TouchableOpacity
        testID="login-btn"
        onPress={() => login({ email: 'marco@venice.it', password: 'Password1' })}
      />
      <TouchableOpacity testID="logout-btn" onPress={() => logout()} />
    </View>
  );
}

describe('AuthContext', () => {
  beforeEach(() => {
    expiredCallback = null;
    jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('restores active session on mount and exposes user/session', async () => {
    let resolveRestore;
    authUseCases.restoreSession.execute.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveRestore = resolve;
        }),
    );

    await render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>,
    );

    expect(screen.getByTestId('restoring').props.children).toBe('true');

    await act(async () => {
      resolveRestore({
        token: 'restored-jwt',
        expiresAt: new Date('2026-12-31T00:00:00.000Z'),
        user: { id: 1, email: 'restored@venice.it', displayName: 'Restored' },
      });
    });

    await waitFor(() => {
      expect(screen.getByTestId('restoring').props.children).toBe('false');
    });
    expect(screen.getByTestId('email').props.children).toBe('restored@venice.it');
    expect(screen.getByTestId('token').props.children).toBe('restored-jwt');
  });

  test('falls back to null session if restoreSession rejects', async () => {
    authUseCases.restoreSession.execute.mockRejectedValue(new Error('Storage error'));

    await render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('restoring').props.children).toBe('false');
    });
    expect(screen.getByTestId('email').props.children).toBe('none');
  });

  test('login updates session and logout clears session', async () => {
    authUseCases.restoreSession.execute.mockResolvedValue(null);
    authUseCases.login.execute.mockResolvedValue({
      token: 'new-jwt',
      expiresAt: new Date('2026-12-31T00:00:00.000Z'),
      user: { id: 2, email: 'marco@venice.it', displayName: 'Marco' },
    });
    authUseCases.logout.execute.mockResolvedValue(undefined);

    await render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('restoring').props.children).toBe('false');
    });

    await fireEvent.press(screen.getByTestId('login-btn'));

    await waitFor(() => {
      expect(screen.getByTestId('token').props.children).toBe('new-jwt');
    });
    expect(authUseCases.login.execute).toHaveBeenCalledWith({
      email: 'marco@venice.it',
      password: 'Password1',
    });
    expect(screen.getByTestId('email').props.children).toBe('marco@venice.it');

    await fireEvent.press(screen.getByTestId('logout-btn'));

    await waitFor(() => {
      expect(screen.getByTestId('token').props.children).toBe('none');
    });
    expect(authUseCases.logout.execute).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('email').props.children).toBe('none');
  });

  test('clears session and alerts user when session expires, and unsubscribes on unmount', async () => {
    authUseCases.restoreSession.execute.mockResolvedValue({
      token: 'active-jwt',
      expiresAt: new Date('2026-12-31T00:00:00.000Z'),
      user: { id: 1, email: 'marco@venice.it', displayName: 'Marco' },
    });

    const { unmount } = await render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('token').props.children).toBe('active-jwt');
    });

    expect(onSessionExpired).toHaveBeenCalledTimes(1);
    await act(async () => {
      expiredCallback();
    });

    expect(screen.getByTestId('token').props.children).toBe('none');
    expect(Alert.alert).toHaveBeenCalledWith('Session expirée', 'Reconnecte-toi.');

    await unmount();
    expect(mockUnsubscribe).toHaveBeenCalledTimes(1);
  });
});
