import { MODELS, callClaude } from "./claudeClient.js";
import { isMockAiEnabled } from "../config/env.js";
import { PREDEFINED_TEAMS } from "../config/teams.js";

const allowedStages = new Set(["planning", "in-flight", "embedding"]);
const teamLabels = new Map(PREDEFINED_TEAMS.map((team) => [team.slug, team.label]));

const NORMALISE_INITIATIVE_TOOL = {
  name: "normalise_initiative",
  description: "Normalise a submitted initiative into structured change-planning metadata.",
  input_schema: {
    type: "object",
    properties: {
      standardised_name: { type: "string" },
      standardised_stage: { type: "string", enum: ["planning", "in-flight", "embedding"] },
      extracted_teams: {
        type: "array",
        items: { type: "string" }
      },
      change_type_tags: {
        type: "array",
        items: { type: "string" }
      },
      summary: { type: "string", maxLength: 80 }
    },
    required: [
      "standardised_name",
      "standardised_stage",
      "extracted_teams",
      "change_type_tags",
      "summary"
    ],
    additionalProperties: false
  }
};

function parseNormaliserInput(input) {
  const requiredFields = [
    "standardised_name",
    "standardised_stage",
    "extracted_teams",
    "change_type_tags",
    "summary"
  ];

  for (const field of requiredFields) {
    if (!(field in input)) {
      throw new Error(`Missing required normalisation field: ${field}`);
    }
  }

  return {
    standardisedName: input.standardised_name,
    standardisedStage: input.standardised_stage,
    extractedTeams: input.extracted_teams,
    changeTypeTags: input.change_type_tags,
    summary: input.summary
  };
}

function slugifyTag(value) {
  if (typeof value !== "string") {
    return "change";
  }

  const slug = value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return slug || "change";
}

function truncateSummary(value) {
  return value.length <= 80 ? value : value.slice(0, 80);
}

function buildMockNormalisation(rawData) {
  const standardisedName =
    typeof rawData.name === "string" && rawData.name.trim() ? rawData.name.trim() : "Untitled initiative";
  const standardisedStage = allowedStages.has(rawData.stage) ? rawData.stage : "planning";
  const extractedTeams = Array.isArray(rawData.impactedTeams)
    ? rawData.impactedTeams.map((team) => teamLabels.get(team) ?? team)
    : [];
  const changeTypeTags = [...new Set([slugifyTag(rawData.businessUnit), "change"])];
  const summary = truncateSummary(
    `${standardisedName} affecting ${extractedTeams.length} team${extractedTeams.length === 1 ? "" : "s"}`
  );

  return {
    standardisedName,
    standardisedStage,
    extractedTeams,
    changeTypeTags,
    summary
  };
}

async function normaliseInitiative(rawData, invokeClaude = callClaude) {
  if (isMockAiEnabled()) {
    return buildMockNormalisation(rawData);
  }

  try {
    const input = await invokeClaude({
      model: MODELS.HAIKU,
      system:
        "You normalise change initiative submissions into consistent labels and extracted metadata.",
      messages: [
        {
          role: "user",
          content: JSON.stringify(rawData)
        }
      ],
      tools: [NORMALISE_INITIATIVE_TOOL],
      tool_choice: {
        type: "tool",
        name: NORMALISE_INITIATIVE_TOOL.name
      },
      max_tokens: 600
    });

    return parseNormaliserInput(input);
  } catch (error) {
    return {
      status: "failed",
      normalised: null,
      error: error instanceof Error ? error.message : "Normalisation failed."
    };
  }
}

export {
  buildMockNormalisation,
  NORMALISE_INITIATIVE_TOOL,
  normaliseInitiative,
  parseNormaliserInput
};
