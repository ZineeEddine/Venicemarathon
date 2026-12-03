export const createUser = ({ id, email, displayName, lastLoginAt = null, createdAt }) => ({
  id,
  email,
  displayName,
  lastLoginAt,
  createdAt,
});
