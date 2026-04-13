import { strict as assert } from "node:assert";
import test from "node:test";
import { getEffectiveDates } from "../src/services/scoringEngine.js";
import { applySimulation } from "../src/services/simulationEngine.js";

test("applySimulation does not mutate the original array", () => {
  const initiatives = [
    { id: 1, startDate: "2026-05-01", endDate: "2026-06-30" },
    { id: 2, startDate: "2026-07-01", endDate: "2026-08-31" }
  ];

  const result = applySimulation(initiatives, {
    initiativeId: 1,
    simStartDate: "2026-06-01",
    simEndDate: "2026-07-31"
  });

  assert.equal(initiatives[0].simStartDate, undefined);
  assert.equal(result[0].simStartDate, "2026-06-01");
  assert.equal(result[1], initiatives[1]);
});

test("getEffectiveDates prefers simulated values when present", () => {
  const dates = getEffectiveDates({
    startDate: "2026-05-01",
    endDate: "2026-06-30",
    simStartDate: "2026-06-01",
    simEndDate: "2026-07-31"
  });

  assert.deepEqual(dates, {
    start: "2026-06-01",
    end: "2026-07-31"
  });
});
