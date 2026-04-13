import { strict as assert } from "node:assert";
import test from "node:test";
import { detectConflicts } from "../src/services/conflictDetector.js";

function createInitiative(id, teams, peopleAffected, startDate, endDate) {
  return {
    id,
    name: `Initiative ${id}`,
    impactedTeams: teams,
    peopleAffected,
    stage: "in-flight",
    startDate,
    endDate
  };
}

test("detectConflicts returns medium conflict for two overlapping initiatives", () => {
  const conflicts = detectConflicts([
    createInitiative(1, ["engineering"], 60, "2026-05-01", "2026-06-30"),
    createInitiative(2, ["engineering"], 60, "2026-06-01", "2026-07-31")
  ]);

  assert.equal(conflicts.length, 1);
  assert.equal(conflicts[0].severity, "medium");
});

test("detectConflicts returns high for three overlapping initiatives", () => {
  const conflicts = detectConflicts([
    createInitiative(1, ["engineering"], 60, "2026-05-01", "2026-06-30"),
    createInitiative(2, ["engineering"], 60, "2026-06-01", "2026-07-31"),
    createInitiative(3, ["engineering"], 60, "2026-06-01", "2026-07-31")
  ]);

  assert.equal(conflicts[0].severity, "high");
});

test("detectConflicts raises severity when people affected exceed 200", () => {
  const conflicts = detectConflicts([
    createInitiative(1, ["finance"], 120, "2026-05-01", "2026-06-30"),
    createInitiative(2, ["finance"], 90, "2026-06-01", "2026-07-31")
  ]);

  assert.equal(conflicts[0].severity, "high");
});

test("detectConflicts merges duplicate initiative sets across multiple months", () => {
  const conflicts = detectConflicts([
    createInitiative(1, ["operations"], 70, "2026-05-01", "2026-07-31"),
    createInitiative(2, ["operations"], 70, "2026-06-01", "2026-08-31")
  ]);

  assert.equal(conflicts.length, 1);
  assert.deepEqual(conflicts[0].overlapMonths, ["2026-06", "2026-07"]);
});

test("detectConflicts returns an empty array when no initiatives overlap", () => {
  const conflicts = detectConflicts([
    createInitiative(1, ["engineering"], 50, "2026-05-01", "2026-05-31"),
    createInitiative(2, ["engineering"], 50, "2026-07-01", "2026-07-31")
  ]);

  assert.deepEqual(conflicts, []);
});
