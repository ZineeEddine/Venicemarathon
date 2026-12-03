import RunRemoteDataSourceImpl from '../../data/datasource/RunRemoteDataSourceImpl';

describe('RunRemoteDataSourceImpl', () => {
  test('executes all run API calls through ApiCallHandler', async () => {
    const api = {
      create: jest.fn().mockResolvedValue('created'),
      list: jest.fn().mockResolvedValue('listed'),
      getById: jest.fn().mockResolvedValue('fetched'),
      delete: jest.fn().mockResolvedValue('deleted'),
    };
    const handler = {
      execute: jest.fn((fn) => fn()),
    };
    const ds = new RunRemoteDataSourceImpl(api, handler);

    await expect(ds.create({ distanceM: 1000 })).resolves.toBe('created');
    await expect(ds.list({ limit: 10, offset: 0 })).resolves.toBe('listed');
    await expect(ds.getById('run-1')).resolves.toBe('fetched');
    await expect(ds.delete('run-1')).resolves.toBe('deleted');

    expect(handler.execute).toHaveBeenCalledTimes(4);
    expect(api.create).toHaveBeenCalledWith({ distanceM: 1000 });
    expect(api.list).toHaveBeenCalledWith({ limit: 10, offset: 0 });
    expect(api.getById).toHaveBeenCalledWith('run-1');
    expect(api.delete).toHaveBeenCalledWith('run-1');
  });
});
