import RunApiService from '../../data/remote/RunApiService';
import { RUN_ENDPOINTS } from '../../data/remote/endpoints';

describe('RunApiService', () => {
  const makeHttp = () => ({
    request: jest.fn().mockResolvedValue({ status: 200, ok: true, text: '{}' }),
  });

  test('create posts to /runs with authenticated: true', async () => {
    const http = makeHttp();
    const service = new RunApiService(http);
    const body = { distanceM: 5000, durationS: 1500 };

    await service.create(body);

    expect(http.request).toHaveBeenCalledWith('POST', RUN_ENDPOINTS.create, {
      body,
      authenticated: true,
    });
  });

  test('list sends GET /runs with default and custom limit/offset query params', async () => {
    const http = makeHttp();
    const service = new RunApiService(http);

    await service.list();
    expect(http.request).toHaveBeenCalledWith('GET', '/runs?limit=20&offset=0', {
      authenticated: true,
    });

    await service.list({ limit: 50, offset: 10 });
    expect(http.request).toHaveBeenCalledWith('GET', '/runs?limit=50&offset=10', {
      authenticated: true,
    });
  });

  test('getById sends GET /runs/:id with URL encoding and authenticated: true', async () => {
    const http = makeHttp();
    const service = new RunApiService(http);

    await service.getById('run/123');

    expect(http.request).toHaveBeenCalledWith('GET', '/runs/run%2F123', {
      authenticated: true,
    });
  });

  test('delete sends DELETE /runs/:id with URL encoding and authenticated: true', async () => {
    const http = makeHttp();
    const service = new RunApiService(http);

    await service.delete('run 123');

    expect(http.request).toHaveBeenCalledWith('DELETE', '/runs/run%20123', {
      authenticated: true,
    });
  });
});
