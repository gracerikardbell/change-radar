import { enumerateMonths, getEffectiveDates } from "./scoringEngine.js";

const SEVERITY_RANK = {
  high: 3,
  medium: 2,
  low: 1
};

function classifySeverity(initiatives) {
  const peopleAffected = initiatives.reduce((total, initiative) => total + initiative.peopleAffected, 0);

  if (initiatives.length >= 3 || peopleAffected >= 200) {
    return "high";
  }

  if (initiatives.length >= 2 || peopleAffected >= 100) {
    return "medium";
  }

  return "low";
}

function detectConflicts(initiatives) {
  const cells = new Map();

  for (const initiative of initiatives) {
    const { start, end } = getEffectiveDates(initiative);
    const months = enumerateMonths(start, end);

    for (const team of initiative.impactedTeams) {
      for (const month of months) {
        const key = `${team}:${month}`;
        const current = cells.get(key) ?? [];
        cells.set(key, [...current, initiative]);
      }
    }
  }

  const merged = new Map();

  for (const [key, value] of cells.entries()) {
    if (value.length < 2) {
      continue;
    }

    const [team, month] = key.split(":");
    const sorted = [...value].sort((left, right) => left.id - right.id);
    const signature = sorted.map((initiative) => initiative.id).join("-");
    const severity = classifySeverity(sorted);
    const existing = merged.get(signature) ?? {
      initiativeIds: sorted.map((initiative) => initiative.id),
      initiativeNames: sorted.map((initiative) => initiative.name),
      affectedTeams: new Set(),
      overlapMonths: new Set(),
      severity: "low"
    };

    existing.affectedTeams.add(team);
    existing.overlapMonths.add(month);

    if (SEVERITY_RANK[severity] > SEVERITY_RANK[existing.severity]) {
      existing.severity = severity;
    }

    merged.set(signature, existing);
  }

  return [...merged.values()]
    .map((conflict) => ({
      id: "",
      initiativeIds: conflict.initiativeIds,
      initiativeNames: conflict.initiativeNames,
      affectedTeams: [...conflict.affectedTeams].sort(),
      overlapMonths: [...conflict.overlapMonths].sort(),
      severity: conflict.severity
    }))
    .sort((left, right) => {
      if (SEVERITY_RANK[right.severity] !== SEVERITY_RANK[left.severity]) {
        return SEVERITY_RANK[right.severity] - SEVERITY_RANK[left.severity];
      }

      if (right.overlapMonths.length !== left.overlapMonths.length) {
        return right.overlapMonths.length - left.overlapMonths.length;
      }

      return left.initiativeIds[0] - right.initiativeIds[0];
    })
    .map((conflict, index) => ({
      ...conflict,
      id: `conflict-${index + 1}`
    }));
}

export { detectConflicts };
