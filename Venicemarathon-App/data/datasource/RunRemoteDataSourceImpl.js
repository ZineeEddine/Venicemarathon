export default class RunRemoteDataSourceImpl {
  constructor(apiService, apiCallHandler) {
    this.api = apiService;
    this.handler = apiCallHandler;
  }

  create(body) {
    return this.handler.execute(() => this.api.create(body));
  }

  list(params) {
    return this.handler.execute(() => this.api.list(params));
  }

  getById(id) {
    return this.handler.execute(() => this.api.getById(id));
  }

  delete(id) {
    return this.handler.execute(() => this.api.delete(id));
  }
}
