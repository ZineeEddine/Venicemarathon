import { RUN_ENDPOINTS } from './endpoints';

export default class RunApiService {
  constructor(httpClient) {
    this.http = httpClient;
  }

  create(body) {
    return this.http.request('POST', RUN_ENDPOINTS.create, {
      body,
      authenticated: true,
    });
  }

  list({ limit = 20, offset = 0 } = {}) {
    const query = new URLSearchParams({
      limit: String(limit),
      offset: String(offset),
    });

    return this.http.request(
      'GET',
      `${RUN_ENDPOINTS.list}?${query.toString()}`,
      { authenticated: true }
    );
  }

  getById(id) {
    return this.http.request('GET', RUN_ENDPOINTS.getById(id), {
      authenticated: true,
    });
  }

  delete(id) {
    return this.http.request('DELETE', RUN_ENDPOINTS.delete(id), {
      authenticated: true,
    });
  }
}
