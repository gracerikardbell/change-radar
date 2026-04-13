import crypto from "node:crypto";

function hashPortfolio(initiatives) {
  const normalized = [...initiatives]
    .map((initiative) => ({
      id: initiative.id,
      effectiveStartDate: initiative.simStartDate ?? initiative.startDate,
      effectiveEndDate: initiative.simEndDate ?? initiative.endDate,
      peopleAffected: initiative.peopleAffected,
      stage: initiative.stage,
      impactedTeams: [...initiative.impactedTeams].sort()
    }))
    .sort((left, right) => left.id - right.id);

  return crypto.createHash("sha256").update(JSON.stringify(normalized)).digest("hex");
}

export { hashPortfolio };
