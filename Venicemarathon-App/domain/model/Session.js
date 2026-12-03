export const createSession = ({ token, expiresAt, user }) => ({ token, expiresAt, user });

export const isSessionActive = (session, now = new Date()) => session.expiresAt > now;
