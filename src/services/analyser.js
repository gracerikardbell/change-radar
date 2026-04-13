import { MODELS, callClaude } from "./claudeClient.js";
import { isMockAiEnabled } from "../config/env.js";
import { getCache, setCache } from "./cacheService.js";
import { hashPortfolio } from "../utils/hashPortfolio.js";

const ANALYSE_PORTFOLIO_TOOL = {
  name: "analyse_portfolio",
  description: "Enrich conflicts and return ranked recommendations for resolving change collisions.",
  input_schema: {
    type: "object",
    properties: {
      conflicts: {
        type: "array",
        items: {
          type: "object",
          properties: {
            conflict_id: { type: "string" },
            narrative: { type: "string" },
            severity: { type: "string", enum: ["low", "medium", "high"] }
          },
          required: ["conflict_id", "narrative", "severity"],
          additionalProperties: false
        }
      },
      recommendations: {
        type: "array",
        items: {
          type: "object",
          properties: {
            rank: { type: "number" },
            action: { type: "string" },
            reason: { type: "string" },
            expected_risk_reduction: { type: "string" },
            confidence: { type: "string", enum: ["high", "medium", "low"] },
            affected_initiative_ids: {
              type: "array",
              items: { type: "number" }
            }
          },
          required: [
            "rank",
            "action",
            "reason",
            "expected_risk_reduction",
            "confidence",
            "affected_initiative_ids"
          ],
          additionalProperties: false
        }
      }
    },
    required: ["conflicts", "recommendations"],
    additionalProperties: false
  }
};

class AnalysisError extends Error {
  constructor(message, retryable = true) {
    super(message);
    this.name = "AnalysisError";
    this.retryable = retryable;
  }
}

function summariseInitiatives(initiatives) {
  return initiatives.map((initiative) => ({
    id: initiative.id,
    name: initiative.name,
    stage: initiative.stage,
    impactedTeams: initiative.impactedTeams,
    startDate: initiative.startDate,
    endDate: initiative.endDate,
    simStartDate: initiative.simStartDate ?? null,
    simEndDate: initiative.simEndDate ?? null,
    people_affected: initiative.peopleAffected
  }));
}

function summariseLoadMatrix(loadMatrix) {
  return Object.entries(loadMatrix)
    .map(([teamSlug, monthlyScores]) => ({
      teamSlug,
      peakScore: Math.max(0, ...Object.values(monthlyScores).map((score) => Number(score) || 0))
    }))
    .sort((left, right) => {
      if (right.peakScore !== left.peakScore) {
        return right.peakScore - left.peakScore;
      }

      return left.teamSlug.localeCompare(right.teamSlug);
    })
    .slice(0, 15);
}

function summariseConflicts(conflicts) {
  return conflicts.slice(0, 12).map((conflict) => ({
    conflict_id: conflict.id,
    initiativeIds: conflict.initiativeIds,
    initiativeNames: conflict.initiativeNames,
    affectedTeams: conflict.affectedTeams,
    overlapMonths: conflict.overlapMonths,
    severity: conflict.severity
  }));
}

function buildAnalysisRequest(initiatives, loadMatrix, conflicts) {
  return {
    initiatives: summariseInitiatives(initiatives),
    conflicts: summariseConflicts(conflicts),
    loadMatrixSummary: summariseLoadMatrix(loadMatrix)
  };
}

function buildMockAnalysis(conflicts) {
  const enrichedConflicts = new Map();
  const recommendations = [];

  conflicts.forEach((conflict, index) => {
    enrichedConflicts.set(conflict.id, {
      narrative: `${conflict.initiativeNames.join(" and ")} overlap on ${conflict.affectedTeams.join(", ")}.`,
      severity: conflict.severity
    });

    recommendations.push({
      rank: index + 1,
      action: `Reschedule ${conflict.initiativeNames[0]}`,
      reason: `Reduce overlap on ${conflict.affectedTeams.join(", ")} during ${conflict.overlapMonths.join(", ")}.`,
      expectedRiskReduction: "Reduces the peak load concentration for the affected teams.",
      confidence: conflict.severity === "high" ? "high" : "medium",
      affectedInitiativeIds: conflict.initiativeIds
    });
  });

  return { enrichedConflicts, recommendations };
}

function parseAnalysisInput(input) {
  const enrichedConflicts = new Map();

  for (const conflict of input.conflicts ?? []) {
    enrichedConflicts.set(conflict.conflict_id, {
      narrative: conflict.narrative,
      severity: conflict.severity
    });
  }

  const recommendations = (input.recommendations ?? [])
    .map((recommendation) => ({
      rank: recommendation.rank,
      action: recommendation.action,
      reason: recommendation.reason,
      expectedRiskReduction: recommendation.expected_risk_reduction,
      confidence: recommendation.confidence,
      affectedInitiativeIds: recommendation.affected_initiative_ids
    }))
    .sort((left, right) => left.rank - right.rank);

  return { enrichedConflicts, recommendations };
}

async function analysePortfolio(
  initiatives,
  loadMatrix,
  conflicts,
  invokeClaude = callClaude
) {
  if (isMockAiEnabled()) {
    return buildMockAnalysis(conflicts);
  }

  try {
    const input = await invokeClaude({
      model: MODELS.SONNET,
      system:
        "You are a change orchestration expert. Explain collisions and return ranked recommendations. For each returned conflict, echo the input conflict_id exactly.",
      messages: [
        {
          role: "user",
          content: JSON.stringify(buildAnalysisRequest(initiatives, loadMatrix, conflicts))
        }
      ],
      tools: [ANALYSE_PORTFOLIO_TOOL],
      tool_choice: {
        type: "tool",
        name: ANALYSE_PORTFOLIO_TOOL.name
      },
      max_tokens: 2048
    });

    return parseAnalysisInput(input);
  } catch (error) {
    throw new AnalysisError(error instanceof Error ? error.message : "Analysis failed.");
  }
}

function mergeAnalysis(conflicts, enrichment) {
  return conflicts.map((conflict) => {
    const match = enrichment.enrichedConflicts.get(conflict.id);

    if (!match) {
      return conflict;
    }

    return {
      ...conflict,
      narrative: match.narrative,
      severity: match.severity ?? conflict.severity
    };
  });
}

async function getOrGenerateAnalysis(initiatives, loadMatrix, conflicts, deps = {}) {
  const resolveHash = deps.hashPortfolio ?? hashPortfolio;
  const resolveCache = deps.getCache ?? getCache;
  const persistCache = deps.setCache ?? setCache;
  const generateAnalysis = deps.analysePortfolio ?? analysePortfolio;

  const portfolioHash = resolveHash(initiatives);
  const cached = resolveCache(portfolioHash);

  if (cached) {
    return {
      conflicts: cached.conflicts,
      recommendations: cached.recommendations,
      fromCache: true
    };
  }

  const enrichment = await generateAnalysis(initiatives, loadMatrix, conflicts);
  const mergedConflicts = mergeAnalysis(conflicts, enrichment);

  persistCache(portfolioHash, mergedConflicts, enrichment.recommendations);

  return {
    conflicts: mergedConflicts,
    recommendations: enrichment.recommendations,
    fromCache: false
  };
}

export {
  ANALYSE_PORTFOLIO_TOOL,
  AnalysisError,
  analysePortfolio,
  buildAnalysisRequest,
  buildMockAnalysis,
  getOrGenerateAnalysis,
  mergeAnalysis,
  parseAnalysisInput
};
