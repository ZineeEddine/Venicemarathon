import { AUTH_ENDPOINTS } from './endpoints';

/** Description des endpoints Auth : méthode, chemin, corps, authentification. Aucune logique. */
export default class AuthApiService {
  constructor(httpClient) {
    this.http = httpClient;
  }

  register(body) {
    return this.http.request('POST', AUTH_ENDPOINTS.register, { body });
  }

  login(body) {
    return this.http.request('POST', AUTH_ENDPOINTS.login, { body });
  }

  logout() {
    return this.http.request('POST', AUTH_ENDPOINTS.logout, { authenticated: true });
  }

  forgotPassword(body) {
    return this.http.request('POST', AUTH_ENDPOINTS.forgotPassword, { body });
  }

  resetPassword(body) {
    return this.http.request('POST', AUTH_ENDPOINTS.resetPassword, { body });
  }

  changePassword(body) {
    return this.http.request('POST', AUTH_ENDPOINTS.changePassword, { body, authenticated: true });
  }
}
