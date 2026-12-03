import { createRun } from '../../domain/model/Run';
import { toDate } from './dateMapper';

export const toRun = (dto) => createRun({
  id: dto.id,
  title: dto.title ?? null,
  startedAt: toDate(dto.startedAt),
  endedAt: dto.endedAt ? toDate(dto.endedAt) : null,
  distanceM: dto.distanceM,
  durationS: dto.durationS,
  avgSpeedMps: dto.avgSpeedMps ?? null,
  caloriesKcal: dto.caloriesKcal ?? null,
  createdAt: toDate(dto.createdAt),
  updatedAt: toDate(dto.updatedAt),
});

export const toRunFromResponse = (response) => toRun(response.run);

export const toRunList = (response) => ({
  runs: response.runs.map(toRun),
  limit: response.limit,
  offset: response.offset,
});
