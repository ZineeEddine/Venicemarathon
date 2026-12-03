export const AUTH_ENDPOINTS = {
  register: '/auth/register',
  login: '/auth/login',
  logout: '/auth/logout',
  forgotPassword: '/auth/forgot-password',
  resetPassword: '/auth/reset-password',
  changePassword: '/auth/change-password',
};

export const RUN_ENDPOINTS = {
  create: '/runs',
  list: '/runs',
  getById: (id) => `/runs/${encodeURIComponent(id)}`,
  delete: (id) => `/runs/${encodeURIComponent(id)}`,
};

