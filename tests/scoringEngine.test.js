import { strict as assert } from "node:assert";
import test from "node:test";
import {
  MAX_HEATMAP_MONTH_SPAN,
  STAGE_MULTIPLIER,
  calculateLoadMatrix,
  enumerateMonths
} from "../src/services/scoringEngine.js";

test("enumerateMonths returns a single entry when start and end share a month", () => {
  assert.deepEqual(enumerateMonths("2026-05-01", "2026-05-31"), ["2026-05"]);
});

test("enumerateMonths rejects unsupported years and unreasonable spans", () => {
  assert.deepEqual(enumerateMonths("0226-06-19", "2026-08-19"), []);
  assert.deepEqual(
    enumerateMonths("2026-01-01", `${2026 + Math.ceil(MAX_HEATMAP_MONTH_SPAN / 12) + 1}-01-01`),
    []
  );
});

test("calculateLoadMatrix scores a single in-flight initiative", () => {
  const matrix = calculateLoadMatrix([
    {
      id: 1,
      impactedTeams: ["engineering"],
      peopleAffected: 200,
      stage: "in-flight",
      startDate: "2026-05-01",
      endDate: "2026-05-31"
    }
  ]);

  assert.equal(matrix.engineering["2026-05"], 2);
});

test("calculateLoadMatrix applies an overlap penalty", () => {
  const matrix = calculateLoadMatrix([
    {
      id: 1,
      impactedTeams: ["engineering"],
      peopleAffected: 150,
      stage: "in-flight",
      startDate: "2026-05-01",
      endDate: "2026-05-31"
    },
    {
      id: 2,
      impactedTeams: ["engineering"],
      peopleAffected: 150,
      stage: "in-flight",
      startDate: "2026-05-01",
      endDate: "2026-05-31"
    }
  ]);

  assert.equal(matrix.engineering["2026-05"], 3.6);
});

test("planning and embedding use lower stage weights than in-flight", () => {
  assert.equal(STAGE_MULTIPLIER.planning, 0.5);
  assert.equal(STAGE_MULTIPLIER.embedding, 0.75);
  assert.equal(STAGE_MULTIPLIER["in-flight"], 1);
});

test("scores clamp to the 1-10 range", () => {
  const matrix = calculateLoadMatrix([
    {
      id: 1,
      impactedTeams: ["finance"],
      peopleAffected: 5,
      stage: "planning",
      startDate: "2026-05-01",
      endDate: "2026-05-31"
    },
    {
      id: 2,
      impactedTeams: ["operations"],
      peopleAffected: 2000,
      stage: "in-flight",
      startDate: "2026-05-01",
      endDate: "2026-05-31"
    },
    {
      id: 3,
      impactedTeams: ["operations"],
      peopleAffected: 2000,
      stage: "in-flight",
      startDate: "2026-05-01",
      endDate: "2026-05-31"
    }
  ]);

  assert.equal(matrix.finance["2026-05"], 1);
  assert.equal(matrix.operations["2026-05"], 7.2);
});

test("scores clamp at 10 when overlap would exceed the maximum", () => {
  const matrix = calculateLoadMatrix(
    Array.from({ length: 4 }, (_, index) => ({
      id: index + 1,
      impactedTeams: ["operations"],
      peopleAffected: 2000,
      stage: "in-flight",
      startDate: "2026-05-01",
      endDate: "2026-05-31"
    }))
  );

  assert.equal(matrix.operations["2026-05"], 10);
});

test("calculateLoadMatrix ignores initiatives with unsupported date ranges", () => {
  const matrix = calculateLoadMatrix([
    {
      id: 1,
      impactedTeams: ["engineering"],
      peopleAffected: 200,
      stage: "in-flight",
      startDate: "0226-06-19",
      endDate: "2026-08-19"
    },
    {
      id: 2,
      impactedTeams: ["finance"],
      peopleAffected: 100,
      stage: "planning",
      startDate: "2026-06-01",
      endDate: "2026-06-30"
    }
  ]);

  assert.equal(matrix.engineering, undefined);
  assert.equal(matrix.finance["2026-06"], 1);
});
