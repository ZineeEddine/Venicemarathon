import RunRepositoryImpl from '../../data/repository/RunRepositoryImpl';

describe('RunRepositoryImpl', () => {
  const makeRemote = () => ({
    create: jest.fn(),
    list: jest.fn(),
    getById: jest.fn(),
    delete: jest.fn(),
  });

  const sampleDto = {
    id: 'run-1',
    title: 'Venice 10K',
    startedAt: '2026-05-01T08:00:00.000000Z',
    endedAt: '2026-05-01T08:50:00.000000Z',
    distanceM: 10000,
    durationS: 3000,
    avgSpeedMps: 3.33,
    caloriesKcal: 600,
    createdAt: '2026-05-01T08:50:01.000Z',
    updatedAt: '2026-05-01T08:50:01.000Z',
  };

  test('create builds CreateRunRequest DTO, calls remote.create, and returns domain Run', async () => {
    const remote = makeRemote();
    remote.create.mockResolvedValue({ run: sampleDto });

    const repo = new RunRepositoryImpl(remote);
    const run = await repo.create({
      startedAt: '2026-05-01T08:00:00.000Z',
      endedAt: '2026-05-01T08:50:00.000Z',
      distanceM: 10000,
      durationS: 3000,
    });

    expect(remote.create).toHaveBeenCalledWith({
      title: null,
      startedAt: '2026-05-01T08:00:00.000Z',
      endedAt: '2026-05-01T08:50:00.000Z',
      distanceM: 10000,
      durationS: 3000,
      caloriesKcal: null,
      points: [],
    });
    expect(run.id).toBe('run-1');
    expect(run.startedAt).toBeInstanceOf(Date);
    expect(run.distanceM).toBe(10000);
  });

  test('list delegates params (defaulting to {}) and maps RunListResponse', async () => {
    const remote = makeRemote();
    remote.list.mockResolvedValue({ runs: [sampleDto], limit: 20, offset: 0 });

    const repo = new RunRepositoryImpl(remote);
    const result = await repo.list();

    expect(remote.list).toHaveBeenCalledWith({});
    expect(result.limit).toBe(20);
    expect(result.offset).toBe(0);
    expect(result.runs).toHaveLength(1);
    expect(result.runs[0].startedAt).toBeInstanceOf(Date);
  });

  test('getById delegates to remote.getById and maps domain Run Details', async () => {
    const remote = makeRemote();
    remote.getById.mockResolvedValue({ run: sampleDto, points: [] });

    const repo = new RunRepositoryImpl(remote);
    const details = await repo.getById('run-1');

    expect(remote.getById).toHaveBeenCalledWith('run-1');
    expect(details.run.id).toBe('run-1');
    expect(details.run.title).toBe('Venice 10K');
    expect(details.points).toEqual([]);
  });

  test('delete delegates to remote.delete', async () => {
    const remote = makeRemote();
    remote.delete.mockResolvedValue({ message: 'Deleted' });

    const repo = new RunRepositoryImpl(remote);
    await expect(repo.delete('run-1')).resolves.toBeUndefined();
    expect(remote.delete).toHaveBeenCalledWith('run-1');
  });
});
