import { strict as assert } from "node:assert";
import test from "node:test";
import { hashPortfolio } from "../src/utils/hashPortfolio.js";

test("hashPortfolio is stable regardless of initiative order", () => {
  const left = hashPortfolio([
    {
      id: 2,
      startDate: "2026-07-01",
      endDate: "2026-08-31",
      peopleAffected: 80,
      stage: "planning",
      impactedTeams: ["operations", "finance"]
    },
    {
      id: 1,
      startDate: "2026-06-01",
      endDate: "2026-06-30",
      peopleAffected: 120,
      stage: "in-flight",
      impactedTeams: ["engineering"]
    }
  ]);

  const right = hashPortfolio([
    {
      id: 1,
      startDate: "2026-06-01",
      endDate: "2026-06-30",
      peopleAffected: 120,
      stage: "in-flight",
      impactedTeams: ["engineering"]
    },
    {
      id: 2,
      startDate: "2026-07-01",
      endDate: "2026-08-31",
      peopleAffected: 80,
      stage: "planning",
      impactedTeams: ["finance", "operations"]
    }
  ]);

  assert.equal(left, right);
});

test("hashPortfolio reflects effective simulation dates", () => {
  const baseline = hashPortfolio([
    {
      id: 1,
      startDate: "2026-06-01",
      endDate: "2026-06-30",
      peopleAffected: 120,
      stage: "planning",
      impactedTeams: ["engineering"]
    }
  ]);

  const simulated = hashPortfolio([
    {
      id: 1,
      startDate: "2026-06-01",
      endDate: "2026-06-30",
      simStartDate: "2026-07-01",
      simEndDate: "2026-07-31",
      peopleAffected: 120,
      stage: "planning",
      impactedTeams: ["engineering"]
    }
  ]);

  assert.notEqual(baseline, simulated);
});

test("hashPortfolio changes when people affected changes", () => {
  const baseline = hashPortfolio([
    {
      id: 1,
      startDate: "2026-06-01",
      endDate: "2026-06-30",
      peopleAffected: 120,
      stage: "planning",
      impactedTeams: ["engineering"]
    }
  ]);

  const updated = hashPortfolio([
    {
      id: 1,
      startDate: "2026-06-01",
      endDate: "2026-06-30",
      peopleAffected: 150,
      stage: "planning",
      impactedTeams: ["engineering"]
    }
  ]);

  assert.notEqual(baseline, updated);
});
