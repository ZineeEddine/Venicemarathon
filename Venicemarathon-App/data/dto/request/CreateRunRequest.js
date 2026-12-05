export const createRunRequest = ({
  title = null,
  startedAt,
  endedAt,
  distanceM,
  durationS,
  caloriesKcal = null,
  points = [],
}) => ({
  title,
  startedAt,
  endedAt,
  distanceM,
  durationS,
  caloriesKcal,
  points,
});
