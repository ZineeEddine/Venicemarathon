import { AppError, ErrorCode } from '../../core/error/AppError';
import { toDate } from '../../data/mapper/dateMapper';
import { toAppError } from '../../data/mapper/errorMapper';
import { toSession, toStoredSession } from '../../data/mapper/sessionMapper';
import { toUser } from '../../data/mapper/userMapper';

describe('Auth data mappers', () => {
  test('toDate handles null/undefined and truncates microseconds to milliseconds', () => {
    expect(toDate(null)).toBeNull();
    expect(toDate(undefined)).toBeNull();
    expect(toDate('')).toBeNull();

    const parsed = toDate('2026-04-10T08:15:30.123456Z');
    expect(parsed).toBeInstanceOf(Date);
    expect(parsed.toISOString()).toBe('2026-04-10T08:15:30.123Z');
  });

  test('toUser maps UserDto fields including optional lastLoginAt', () => {
    const userWithoutLogin = toUser({
      id: 10,
      email: 'marco@venice.it',
      displayName: 'Marco',
      lastLoginAt: null,
      createdAt: '2026-04-01T10:00:00.000000Z',
    });

    expect(userWithoutLogin).toEqual({
      id: 10,
      email: 'marco@venice.it',
      displayName: 'Marco',
      lastLoginAt: null,
      createdAt: new Date('2026-04-01T10:00:00.000Z'),
    });

    const userWithLogin = toUser({
      id: 10,
      email: 'marco@venice.it',
      displayName: 'Marco',
      lastLoginAt: '2026-04-02T12:30:00.987654Z',
      createdAt: '2026-04-01T10:00:00.000000Z',
    });
    expect(userWithLogin.lastLoginAt).toEqual(new Date('2026-04-02T12:30:00.987Z'));
  });

  test('toSession and toStoredSession round-trip accurately', () => {
    const dto = {
      token: 'jwt-token',
      expiresAt: '2026-05-01T00:00:00.555999Z',
      user: {
        id: 5,
        email: 'elena@venice.it',
        displayName: 'Elena',
        lastLoginAt: null,
        createdAt: '2026-04-01T09:00:00.111222Z',
      },
    };

    const session = toSession(dto);
    expect(session.token).toBe('jwt-token');
    expect(session.expiresAt).toEqual(new Date('2026-05-01T00:00:00.555Z'));
    expect(session.user.createdAt).toEqual(new Date('2026-04-01T09:00:00.111Z'));

    const stored = toStoredSession(session);
    expect(stored).toEqual({
      token: 'jwt-token',
      expiresAt: '2026-05-01T00:00:00.555Z',
      user: {
        id: 5,
        email: 'elena@venice.it',
        displayName: 'Elena',
        lastLoginAt: null,
        createdAt: '2026-04-01T09:00:00.111Z',
      },
    });

    expect(toSession(stored)).toEqual(session);
  });

  test('toAppError maps API error body and falls back cleanly when body is missing', () => {
    const full = toAppError(400, {
      code: ErrorCode.VALIDATION,
      message: 'Requête invalide',
      details: [{ field: 'email', message: 'Email invalide.' }],
    });
    expect(full).toBeInstanceOf(AppError);
    expect(full.status).toBe(400);
    expect(full.code).toBe(ErrorCode.VALIDATION);
    expect(full.message).toBe('Requête invalide');
    expect(full.details).toEqual([{ field: 'email', message: 'Email invalide.' }]);

    const fallback = toAppError(502, null);
    expect(fallback.status).toBe(502);
    expect(fallback.code).toBe(ErrorCode.UNKNOWN);
    expect(fallback.message).toBe('Erreur serveur (502).');
    expect(fallback.details).toEqual([]);
  });
});
