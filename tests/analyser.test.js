import { strict as assert } from "node:assert";
import test from "node:test";
import {
  AnalysisError,
  analysePortfolio,
  buildAnalysisRequest,
  getOrGenerateAnalysis
} from "../src/services/analyser.js";

const sampleConflicts = [
  {
    id: "conflict-1",
    initiativeIds: [1, 2],
    initiativeNames: ["One", "Two"],
    affectedTeams: ["engineering"],
    overlapMonths: ["2026-06"],
    severity: "medium"
  }
];

const sampleLoadMatrix = {
  engineering: {
    "2026-06": 7.2
  }
};

test("getOrGenerateAnalysis returns cached results without calling the analyser", async () => {
  let analyserCalled = false;

  const result = await getOrGenerateAnalysis([], sampleLoadMatrix, sampleConflicts, {
    hashPortfolio: () => "hash",
    getCache: () => ({
      conflicts: [{ id: "conflict-1" }],
      recommendations: [{ rank: 1 }]
    }),
    analysePortfolio: async () => {
      analyserCalled = true;
      return { enrichedConflicts: new Map(), recommendations: [] };
    },
    setCache: () => {}
  });

  assert.equal(analyserCalled, false);
  assert.equal(result.fromCache, true);
});

test("getOrGenerateAnalysis stores generated results on cache miss", async () => {
  let stored = null;

  const result = await getOrGenerateAnalysis(
    [{ id: 1, impactedTeams: ["engineering"], startDate: "2026-06-01", endDate: "2026-06-30", stage: "planning" }],
    sampleLoadMatrix,
    sampleConflicts,
    {
      hashPortfolio: () => "hash",
      getCache: () => null,
      analysePortfolio: async () => ({
        enrichedConflicts: new Map([
          ["conflict-1", { narrative: "Overlap detected.", severity: "high" }]
        ]),
        recommendations: [
          {
            rank: 1,
            action: "Delay One",
            reason: "Reduce overlap",
            expectedRiskReduction: "Lower peak load",
            confidence: "high",
            affectedInitiativeIds: [1, 2]
          }
        ]
      }),
      setCache: (hash, conflicts, recommendations) => {
        stored = { hash, conflicts, recommendations };
      }
    }
  );

  assert.equal(result.fromCache, false);
  assert.equal(stored.hash, "hash");
  assert.equal(result.conflicts[0].severity, "high");
});

test("analysePortfolio returns mock analysis when MOCK_AI=true", async () => {
  process.env.MOCK_AI = "true";

  try {
    const result = await analysePortfolio([], sampleLoadMatrix, sampleConflicts);
    assert.equal(result.recommendations.length, 1);
    assert.equal(result.recommendations[0].rank, 1);
  } finally {
    process.env.MOCK_AI = "false";
  }
});

test("analysePortfolio surfaces Claude failures as AnalysisError", async () => {
  await assert.rejects(
    analysePortfolio([], sampleLoadMatrix, sampleConflicts, async () => {
      throw new Error("Claude down");
    }),
    (error) => error instanceof AnalysisError && error.message === "Claude down"
  );
});

test("buildAnalysisRequest truncates load matrix summaries to the top 15 teams", () => {
  const loadMatrix = Object.fromEntries(
    Array.from({ length: 16 }, (_, index) => [
      `team-${index}`,
      {
        "2026-06": index + 1
      }
    ])
  );

  const payload = buildAnalysisRequest(
    [
      {
        id: 1,
        name: "One",
        stage: "planning",
        impactedTeams: ["team-1"],
        peopleAffected: 80,
        startDate: "2026-06-01",
        endDate: "2026-06-30"
      }
    ],
    loadMatrix,
    sampleConflicts
  );

  assert.equal(payload.loadMatrixSummary.length, 15);
  assert.equal(payload.loadMatrixSummary[0].teamSlug, "team-15");
  assert.equal(payload.loadMatrixSummary[0].peakScore, 16);
  assert.equal(
    payload.loadMatrixSummary.some((entry) => entry.teamSlug === "team-0"),
    false
  );
  assert.equal(payload.initiatives[0].people_affected, 80);
});

test("buildAnalysisRequest emits bounded conflict summaries keyed by conflict_id", () => {
  const conflicts = Array.from({ length: 13 }, (_, index) => ({
    id: `conflict-${index + 1}`,
    initiativeIds: [index + 1, index + 2],
    initiativeNames: [`One ${index}`, `Two ${index}`],
    affectedTeams: ["engineering"],
    overlapMonths: ["2026-06"],
    severity: "medium"
  }));

  const payload = buildAnalysisRequest([], sampleLoadMatrix, conflicts);

  assert.equal(payload.conflicts.length, 12);
  assert.deepEqual(payload.conflicts[0], {
    conflict_id: "conflict-1",
    initiativeIds: [1, 2],
    initiativeNames: ["One 0", "Two 0"],
    affectedTeams: ["engineering"],
    overlapMonths: ["2026-06"],
    severity: "medium"
  });
  assert.equal(
    payload.conflicts.some((conflict) => conflict.conflict_id === "conflict-13"),
    false
  );
});
