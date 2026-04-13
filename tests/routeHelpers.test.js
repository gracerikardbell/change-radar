import { strict as assert } from "node:assert";
import test from "node:test";
import { buildSummary, validateSimulationBody } from "../src/routes/dashboard.js";
import { validateInitiativePayload } from "../src/routes/initiatives.js";

test("validateInitiativePayload rejects invalid team slugs and inverted dates", () => {
  const errors = validateInitiativePayload({
    name: "Quarterly ERP Rollout",
    businessUnit: "Finance",
    impactedTeams: ["unknown-team"],
    peopleAffected: 120,
    startDate: "2026-07-01",
    endDate: "2026-06-01",
    stage: "planning"
  });

  assert.equal(errors.impactedTeams, "Impacted teams must come from the predefined team list.");
  assert.equal(errors.endDate, "End date must be on or after start date.");
});

test("validateInitiativePayload rejects malformed ISO dates", () => {
  const errors = validateInitiativePayload({
    name: "Quarterly ERP Rollout",
    businessUnit: "Finance",
    impactedTeams: ["finance"],
    peopleAffected: 120,
    startDate: "2026-13-01",
    endDate: "2026-02-30",
    stage: "planning"
  });

  assert.equal(errors.startDate, "Start date must be a valid YYYY-MM-DD date.");
  assert.equal(errors.endDate, "End date must be a valid YYYY-MM-DD date.");
});

test("validateInitiativePayload rejects dates outside the supported planning range", () => {
  const errors = validateInitiativePayload({
    name: "Quarterly ERP Rollout",
    businessUnit: "Finance",
    impactedTeams: ["finance"],
    peopleAffected: 120,
    startDate: "0226-06-19",
    endDate: "2026-08-19",
    stage: "planning"
  });

  assert.equal(errors.startDate, "Start date must be a valid YYYY-MM-DD date.");
});

test("validateInitiativePayload accepts a fully valid initiative", () => {
  const errors = validateInitiativePayload({
    name: "Quarterly ERP Rollout",
    businessUnit: "Finance",
    impactedTeams: ["finance", "operations"],
    peopleAffected: 120,
    startDate: "2026-06-01",
    endDate: "2026-07-01",
    stage: "planning"
  });

  assert.deepEqual(errors, {});
});

test("validateSimulationBody enforces integer ids and date ordering", () => {
  const errors = validateSimulationBody({
    initiativeId: 1.5,
    simStartDate: "2026-07-15",
    simEndDate: "2026-07-01"
  });

  assert.equal(errors.initiativeId, "initiativeId must be an integer.");
  assert.equal(errors.simEndDate, "Simulation end date must be on or after start date.");
});

test("validateSimulationBody rejects malformed ISO dates", () => {
  const errors = validateSimulationBody({
    initiativeId: 1,
    simStartDate: "2026-13-01",
    simEndDate: "2026-02-30"
  });

  assert.equal(errors.simStartDate, "Simulation start date must be a valid YYYY-MM-DD date.");
  assert.equal(errors.simEndDate, "Simulation end date must be a valid YYYY-MM-DD date.");
});

test("validateSimulationBody accepts a fully valid simulation payload", () => {
  const errors = validateSimulationBody({
    initiativeId: 1,
    simStartDate: "2026-07-01",
    simEndDate: "2026-07-15"
  });

  assert.deepEqual(errors, {});
});

test("buildSummary counts teams at score 7 or above as high load", () => {
  const summary = buildSummary(
    [{ id: 1 }, { id: 2 }],
    {
      engineering: { "2026-06": 6.99 },
      finance: { "2026-06": 7 },
      operations: { "2026-06": 7.01 }
    },
    [{ id: "conflict-1" }]
  );

  assert.deepEqual(summary, {
    initiativeCount: 2,
    highLoadTeamCount: 2,
    conflictCount: 1
  });
});
