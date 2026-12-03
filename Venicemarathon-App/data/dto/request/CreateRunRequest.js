export const createRunRequest = ({
  title = null,
  startedAt,
  endedAt,
  distanceM,
  durationS,
  caloriesKcal = null,
}) => ({
  title,
  startedAt,
  endedAt,
  distanceM,
  durationS,
  caloriesKcal,
});
