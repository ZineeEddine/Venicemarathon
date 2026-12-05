import { createRunRequest } from '../../data/dto/request/CreateRunRequest';
import { toRun, toRunFromResponse, toRunList } from '../../data/mapper/runMapper';

describe('CreateRunRequest & runMapper', () => {
  test('createRunRequest defaults optional title and caloriesKcal to null', () => {
    expect(
      createRunRequest({
        startedAt: '2026-05-01T08:00:00.000Z',
        endedAt: '2026-05-01T08:30:00.000Z',
        distanceM: 5000,
        durationS: 1800,
      }),
    ).toEqual({
      title: null,
      startedAt: '2026-05-01T08:00:00.000Z',
      endedAt: '2026-05-01T08:30:00.000Z',
      distanceM: 5000,
      durationS: 1800,
      caloriesKcal: null,
      points: [],
    });
  });

  test('toRun maps RunDto including microsecond timestamps and nullable fields', () => {
    const run = toRun({
      id: 'run-1',
      title: undefined,
      startedAt: '2026-05-01T08:00:00.123456Z',
      endedAt: null,
      distanceM: 4200,
      durationS: 1200,
      avgSpeedMps: undefined,
      caloriesKcal: undefined,
      createdAt: '2026-05-01T08:20:00.654321Z',
      updatedAt: '2026-05-01T08:20:00.654321Z',
    });

    expect(run).toEqual({
      id: 'run-1',
      title: null,
      startedAt: new Date('2026-05-01T08:00:00.123Z'),
      endedAt: null,
      distanceM: 4200,
      durationS: 1200,
      avgSpeedMps: null,
      caloriesKcal: null,
      createdAt: new Date('2026-05-01T08:20:00.654Z'),
      updatedAt: new Date('2026-05-01T08:20:00.654Z'),
    });
  });

  test('toRunFromResponse maps response.run and toRunList maps paginated runs', () => {
    const dto = {
      id: 'run-2',
      title: 'Grand Canal',
      startedAt: '2026-05-02T09:00:00.000Z',
      endedAt: '2026-05-02T09:45:00.000Z',
      distanceM: 8000,
      durationS: 2700,
      avgSpeedMps: 2.96,
      caloriesKcal: 500,
      createdAt: '2026-05-02T09:45:01.000Z',
      updatedAt: '2026-05-02T09:45:01.000Z',
    };

    const single = toRunFromResponse({ run: dto });
    expect(single.id).toBe('run-2');
    expect(single.title).toBe('Grand Canal');
    expect(single.endedAt).toEqual(new Date('2026-05-02T09:45:00.000Z'));

    const list = toRunList({ runs: [dto], limit: 10, offset: 5 });
    expect(list).toEqual({
      runs: [single],
      limit: 10,
      offset: 5,
    });
  });
});
