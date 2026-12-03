import AuthRemoteDataSource from './AuthRemoteDataSource';

export default class AuthRemoteDataSourceImpl extends AuthRemoteDataSource {
  constructor(apiService, apiCallHandler) {
    super();
    this.api = apiService;
    this.handler = apiCallHandler;
  }

  register(request) {
    return this.handler.execute(() => this.api.register(request));
  }

  login(request) {
    return this.handler.execute(() => this.api.login(request));
  }

  logout() {
    return this.handler.execute(() => this.api.logout());
  }

  forgotPassword(request) {
    return this.handler.execute(() => this.api.forgotPassword(request));
  }

  resetPassword(request) {
    return this.handler.execute(() => this.api.resetPassword(request));
  }

  changePassword(request) {
    return this.handler.execute(() => this.api.changePassword(request));
  }
}
