import { createRun } from '../../domain/model/Run';
import RunRepository from '../../domain/repository/RunRepository';

describe('Run domain model & repository contract', () => {
  test('createRun populates all fields and applies null defaults for optional fields', () => {
    const startedAt = new Date('2026-05-01T08:00:00.000Z');
    const createdAt = new Date('2026-05-01T08:30:00.000Z');
    const updatedAt = new Date('2026-05-01T08:30:00.000Z');

    const minimal = createRun({
      id: 'run-1',
      startedAt,
      distanceM: 5000,
      durationS: 1500,
      createdAt,
      updatedAt,
    });

    expect(minimal).toEqual({
      id: 'run-1',
      title: null,
      startedAt,
      endedAt: null,
      distanceM: 5000,
      durationS: 1500,
      avgSpeedMps: null,
      caloriesKcal: null,
      createdAt,
      updatedAt,
    });

    const endedAt = new Date('2026-05-01T08:25:00.000Z');
    const full = createRun({
      id: 'run-2',
      title: 'Sortie Lagune',
      startedAt,
      endedAt,
      distanceM: 10000,
      durationS: 3000,
      avgSpeedMps: 3.33,
      caloriesKcal: 650,
      createdAt,
      updatedAt,
    });

    expect(full.title).toBe('Sortie Lagune');
    expect(full.endedAt).toBe(endedAt);
    expect(full.avgSpeedMps).toBe(3.33);
    expect(full.caloriesKcal).toBe(650);
  });

  test('RunRepository base methods reject with not implemented errors', async () => {
    const base = new RunRepository();
    await expect(base.create({})).rejects.toThrow('RunRepository.create() non implémenté');
    await expect(base.list({})).rejects.toThrow('RunRepository.list() non implémenté');
    await expect(base.getById('1')).rejects.toThrow('RunRepository.getById() non implémenté');
    await expect(base.delete('1')).rejects.toThrow('RunRepository.delete() non implémenté');
  });
});
