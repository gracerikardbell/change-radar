const MIN_SUPPORTED_YEAR = 2000;
const MAX_SUPPORTED_YEAR = 2100;
const MAX_HEATMAP_MONTH_SPAN = 36;

function parseSupportedDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null;
  }

  const year = Number(value.slice(0, 4));

  if (!Number.isInteger(year) || year < MIN_SUPPORTED_YEAR || year > MAX_SUPPORTED_YEAR) {
    return null;
  }

  const parsed = new Date(`${value}T00:00:00Z`);

  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
    return null;
  }

  return parsed;
}

function getEffectiveDates(initiative) {
  return {
    start: initiative.simStartDate ?? initiative.startDate,
    end: initiative.simEndDate ?? initiative.endDate
  };
}

function enumerateMonths(startDate, endDate) {
  const start = parseSupportedDate(startDate);
  const end = parseSupportedDate(endDate);

  if (!start || !end || start > end) {
    return [];
  }

  const months = [];
  const cursor = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), 1));
  const endCursor = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), 1));

  while (cursor <= endCursor) {
    months.push(cursor.toISOString().slice(0, 7));

    if (months.length > MAX_HEATMAP_MONTH_SPAN) {
      return [];
    }

    cursor.setUTCMonth(cursor.getUTCMonth() + 1);
  }

  return months;
}

const STAGE_MULTIPLIER = {
  planning: 0.5,
  "in-flight": 1,
  embedding: 0.75
};

function calculateLoadMatrix(initiatives) {
  const rawScores = new Map();

  for (const initiative of initiatives) {
    const { start, end } = getEffectiveDates(initiative);
    const months = enumerateMonths(start, end);

    if (!months.length) {
      continue;
    }

    const baseLoad = Math.min(initiative.peopleAffected / 100, 3);
    const stageWeight = STAGE_MULTIPLIER[initiative.stage] ?? 1;
    const contribution = baseLoad * stageWeight;

    for (const team of initiative.impactedTeams) {
      for (const month of months) {
        const key = `${team}:${month}`;
        const current = rawScores.get(key) ?? { total: 0, count: 0 };
        rawScores.set(key, {
          total: current.total + contribution,
          count: current.count + 1
        });
      }
    }
  }

  const matrix = {};

  for (const [key, value] of rawScores.entries()) {
    const [team, month] = key.split(":");
    const overlapAdjusted =
      value.count > 1 ? value.total * (1 + 0.2 * (value.count - 1)) : value.total;
    const score = Math.min(10, Math.max(1, Number(overlapAdjusted.toFixed(2))));

    if (!matrix[team]) {
      matrix[team] = {};
    }

    matrix[team][month] = score;
  }

  return matrix;
}

export {
  MAX_HEATMAP_MONTH_SPAN,
  STAGE_MULTIPLIER,
  calculateLoadMatrix,
  enumerateMonths,
  getEffectiveDates
};
