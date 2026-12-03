import { createSession, isSessionActive } from '../../domain/model/Session';
import { createUser } from '../../domain/model/User';

describe('Domain models (Session & User)', () => {
  test('createUser populates fields and defaults lastLoginAt to null', () => {
    const createdAt = new Date('2026-01-01T10:00:00.000Z');
    const user = createUser({
      id: 42,
      email: 'runner@venice.it',
      displayName: 'Marco',
      createdAt,
    });

    expect(user).toEqual({
      id: 42,
      email: 'runner@venice.it',
      displayName: 'Marco',
      lastLoginAt: null,
      createdAt,
    });
  });

  test('isSessionActive returns true only when expiresAt is strictly after now', () => {
    const user = createUser({
      id: 1,
      email: 'runner@venice.it',
      displayName: 'Marco',
      createdAt: new Date('2026-01-01T10:00:00.000Z'),
    });
    const now = new Date('2026-06-01T12:00:00.000Z');

    const active = createSession({
      token: 'jwt-1',
      expiresAt: new Date('2026-06-01T12:00:01.000Z'),
      user,
    });
    const equalExpiry = createSession({
      token: 'jwt-2',
      expiresAt: new Date('2026-06-01T12:00:00.000Z'),
      user,
    });
    const expired = createSession({
      token: 'jwt-3',
      expiresAt: new Date('2026-06-01T11:59:59.000Z'),
      user,
    });

    expect(isSessionActive(active, now)).toBe(true);
    expect(isSessionActive(equalExpiry, now)).toBe(false);
    expect(isSessionActive(expired, now)).toBe(false);
  });
});
