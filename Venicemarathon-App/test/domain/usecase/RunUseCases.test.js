import CreateRunUseCase from '../../../domain/usecase/run/CreateRunUseCase';
import DeleteRunUseCase from '../../../domain/usecase/run/DeleteRunUseCase';
import GetRunByIdUseCase from '../../../domain/usecase/run/GetRunByIdUseCase';
import GetRunsUseCase from '../../../domain/usecase/run/GetRunsUseCase';

describe('Run UseCases', () => {
  const makeRepo = () => ({
    create: jest.fn(),
    list: jest.fn(),
    getById: jest.fn(),
    delete: jest.fn(),
  });

  test('CreateRunUseCase delegates to repository.create and propagates result or error', async () => {
    const repo = makeRepo();
    const params = {
      title: 'Morning run',
      startedAt: '2026-05-01T07:00:00.000Z',
      endedAt: '2026-05-01T07:30:00.000Z',
      distanceM: 5000,
      durationS: 1800,
      caloriesKcal: 320,
    };
    const created = { id: 'run-1', ...params };
    repo.create.mockResolvedValue(created);

    const useCase = new CreateRunUseCase(repo);
    await expect(useCase.execute(params)).resolves.toBe(created);
    expect(repo.create).toHaveBeenCalledWith(params);

    const err = new Error('Validation failed');
    repo.create.mockRejectedValueOnce(err);
    await expect(useCase.execute(params)).rejects.toBe(err);
  });

  test('GetRunsUseCase delegates to repository.list with default empty object or custom pagination', async () => {
    const repo = makeRepo();
    const listResult = { runs: [{ id: 'run-1' }], limit: 20, offset: 0 };
    repo.list.mockResolvedValue(listResult);

    const useCase = new GetRunsUseCase(repo);
    await expect(useCase.execute()).resolves.toBe(listResult);
    expect(repo.list).toHaveBeenCalledWith({});

    await useCase.execute({ limit: 10, offset: 20 });
    expect(repo.list).toHaveBeenCalledWith({ limit: 10, offset: 20 });
  });

  test('GetRunByIdUseCase delegates to repository.getById', async () => {
    const repo = makeRepo();
    const run = { id: 'run-42', distanceM: 12000 };
    repo.getById.mockResolvedValue(run);

    const useCase = new GetRunByIdUseCase(repo);
    await expect(useCase.execute('run-42')).resolves.toBe(run);
    expect(repo.getById).toHaveBeenCalledWith('run-42');
  });

  test('DeleteRunUseCase delegates to repository.delete', async () => {
    const repo = makeRepo();
    repo.delete.mockResolvedValue(undefined);

    const useCase = new DeleteRunUseCase(repo);
    await expect(useCase.execute('run-42')).resolves.toBeUndefined();
    expect(repo.delete).toHaveBeenCalledWith('run-42');
  });
});
