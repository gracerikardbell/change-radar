import { strict as assert } from "node:assert";
import test from "node:test";
import { buildMockNormalisation, normaliseInitiative } from "../src/services/normaliser.js";

test("normaliseInitiative returns structured output when Claude responds with valid tool data", async () => {
  const result = await normaliseInitiative(
    { name: "Test initiative" },
    async () => ({
      standardised_name: "Test initiative",
      standardised_stage: "planning",
      extracted_teams: ["Engineering"],
      change_type_tags: ["platform"],
      summary: "Planned technology change"
    })
  );

  assert.deepEqual(result, {
    standardisedName: "Test initiative",
    standardisedStage: "planning",
    extractedTeams: ["Engineering"],
    changeTypeTags: ["platform"],
    summary: "Planned technology change"
  });
});

test("normaliseInitiative returns failed when required fields are missing", async () => {
  const result = await normaliseInitiative(
    { name: "Broken initiative" },
    async () => ({
      standardised_name: "Broken initiative"
    })
  );

  assert.equal(result.status, "failed");
  assert.match(result.error, /Missing required normalisation field/);
});

test("normaliseInitiative returns failed when Claude throws", async () => {
  const result = await normaliseInitiative({ name: "Error initiative" }, async () => {
    throw new Error("Claude unavailable");
  });

  assert.equal(result.status, "failed");
  assert.equal(result.normalised, null);
  assert.equal(result.error, "Claude unavailable");
});

test("normaliseInitiative returns deterministic mock output when MOCK_AI=true", async () => {
  const previousMockAi = process.env.MOCK_AI;
  process.env.MOCK_AI = "true";

  try {
    const result = await normaliseInitiative({
      name: "Quarterly ERP Rollout",
      businessUnit: "Finance Operations",
      impactedTeams: ["finance", "operations"],
      stage: "in-flight"
    });

    assert.deepEqual(result, {
      standardisedName: "Quarterly ERP Rollout",
      standardisedStage: "in-flight",
      extractedTeams: ["Finance", "Operations"],
      changeTypeTags: ["finance-operations", "change"],
      summary: "Quarterly ERP Rollout affecting 2 teams"
    });
  } finally {
    if (previousMockAi === undefined) {
      delete process.env.MOCK_AI;
    } else {
      process.env.MOCK_AI = previousMockAi;
    }
  }
});

test("buildMockNormalisation falls back to safe defaults for incomplete payloads", () => {
  assert.deepEqual(buildMockNormalisation({}), {
    standardisedName: "Untitled initiative",
    standardisedStage: "planning",
    extractedTeams: [],
    changeTypeTags: ["change"],
    summary: "Untitled initiative affecting 0 teams"
  });
});
