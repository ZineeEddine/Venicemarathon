import { createSession } from '../../domain/model/Session';
import { toDate } from './dateMapper';
import { toUser } from './userMapper';

/** LoginResponse -> Session (domaine) */
export const toSession = (response) =>
  createSession({
    token: response.token,
    expiresAt: toDate(response.expiresAt),
    user: toUser(response.user),
  });

/** Session -> objet stockable */
export const toStoredSession = (session) => ({
  token: session.token,
  expiresAt: session.expiresAt.toISOString(),
  user: {
    ...session.user,
    lastLoginAt: session.user.lastLoginAt?.toISOString() ?? null,
    createdAt: session.user.createdAt.toISOString(),
  },
});
