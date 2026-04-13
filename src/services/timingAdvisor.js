import { MODELS, callClaude } from "./claudeClient.js";
import { isMockAiEnabled } from "../config/env.js";
import { calculateLoadMatrix } from "./scoringEngine.js";

const SUGGEST_TIMING_TOOL = {
  name: "suggest_timing",
  description: "Analyze the change portfolio and suggest optimal timing windows for an initiative.",
  input_schema: {
    type: "object",
    properties: {
      analysis_summary: {
        type: "string",
        description: "Brief explanation of the current timing situation and key findings"
      },
      suggestions: {
        type: "array",
        items: {
          type: "object",
          properties: {
            label: {
              type: "string",
              description: "Short label for this option (e.g., 'Recommended Window', 'Alternative Option')"
            },
            start_date: {
              type: "string",
              description: "Suggested start date in YYYY-MM-DD format"
            },
            end_date: {
              type: "string",
              description: "Suggested end date in YYYY-MM-DD format"
            },
            rationale: {
              type: "string",
              description: "Why this timing is recommended"
            },
            risk_level: {
              type: "string",
              enum: ["low", "medium", "high"]
            },
            conflicts_avoided: {
              type: "number",
              description: "Estimated number of conflicts this timing would avoid"
            }
          },
          required: ["label", "start_date", "end_date", "rationale", "risk_level", "conflicts_avoided"]
        },
        minItems: 1,
        maxItems: 3
      },
      current_timing_assessment: {
        type: "object",
        properties: {
          risk_level: { type: "string", enum: ["low", "medium", "high"] },
          conflict_count: { type: "number" },
          overloaded_teams: { type: "array", items: { type: "string" } },
          recommendation: { type: "string" }
        },
        required: ["risk_level", "conflict_count", "overloaded_teams", "recommendation"]
      }
    },
    required: ["analysis_summary", "suggestions", "current_timing_assessment"],
    additionalProperties: false
  }
};

function summarisePortfolioForTiming(initiatives, targetInitiativeId) {
  const target = initiatives.find((i) => i.id === targetInitiativeId);
  const others = initiatives.filter((i) => i.id !== targetInitiativeId);

  return {
    targetInitiative: target
      ? {
          id: target.id,
          name: target.name,
          impactedTeams: target.impactedTeams,
          currentStart: target.simStartDate || target.startDate,
          currentEnd: target.simEndDate || target.endDate,
          originalStart: target.startDate,
          originalEnd: target.endDate,
          peopleAffected: target.peopleAffected,
          stage: target.stage
        }
      : null,
    otherInitiatives: others.map((i) => ({
      id: i.id,
      name: i.name,
      impactedTeams: i.impactedTeams,
      startDate: i.simStartDate || i.startDate,
      endDate: i.simEndDate || i.endDate,
      peopleAffected: i.peopleAffected
    }))
  };
}

function findLowLoadWindows(loadMatrix, targetTeams) {
  const windows = [];
  const months = new Set();

  // Collect all months from the load matrix
  for (const teamScores of Object.values(loadMatrix)) {
    for (const month of Object.keys(teamScores)) {
      months.add(month);
    }
  }

  const sortedMonths = [...months].sort();

  for (const month of sortedMonths) {
    let maxTeamLoad = 0;

    for (const team of targetTeams) {
      const score = loadMatrix[team]?.[month] ?? 0;
      maxTeamLoad = Math.max(maxTeamLoad, score);
    }

    windows.push({
      month,
      maxTeamLoad,
      riskLevel: maxTeamLoad >= 7 ? "high" : maxTeamLoad >= 4 ? "medium" : "low"
    });
  }

  return windows;
}

function buildMockTimingSuggestions(initiatives, targetInitiativeId, loadMatrix) {
  const target = initiatives.find((i) => i.id === targetInitiativeId);

  if (!target) {
    return {
      analysisSummary:
        "Unable to analyze timing - initiative not found.",
      suggestions: [],
      currentTimingAssessment: {
        riskLevel: "medium",
        conflictCount: 0,
        overloadedTeams: [],
        recommendation: "Please select a valid initiative."
      }
    };
  }

  const currentStart = target.simStartDate || target.startDate;
  const currentEnd = target.simEndDate || target.endDate;
  const teams = target.impactedTeams || [];

  // Find overloaded teams based on current timing
  const overloadedTeams = [];
  const startMonth = currentStart.slice(0, 7);
  const endMonth = currentEnd.slice(0, 7);

  for (const team of teams) {
    const teamScores = loadMatrix[team] || {};
    for (const [month, score] of Object.entries(teamScores)) {
      if (month >= startMonth && month <= endMonth && score >= 7) {
        if (!overloadedTeams.includes(team)) {
          overloadedTeams.push(team);
        }
      }
    }
  }

  // Calculate a suggested window 3 months later
  const suggestedStart = new Date(currentStart);
  suggestedStart.setMonth(suggestedStart.getMonth() + 3);
  const suggestedEnd = new Date(currentEnd);
  suggestedEnd.setMonth(suggestedEnd.getMonth() + 3);

  // Calculate alternative window 1 month earlier
  const altStart = new Date(currentStart);
  altStart.setMonth(altStart.getMonth() - 1);
  const altEnd = new Date(currentEnd);
  altEnd.setMonth(altEnd.getMonth() - 1);

  const formatDate = (d) => d.toISOString().slice(0, 10);

  return {
    analysisSummary: `Analysis of "${target.name}" timing against ${initiatives.length - 1} other initiatives. ${overloadedTeams.length > 0 ? `Teams ${overloadedTeams.join(", ")} are currently overloaded during this period.` : "Current timing has manageable team load."}`,
    suggestions: [
      {
        label: "Recommended Window",
        startDate: formatDate(suggestedStart),
        endDate: formatDate(suggestedEnd),
        rationale: `Moving 3 months later allows ${teams.join(", ")} to complete existing commitments first, reducing overlap with concurrent initiatives.`,
        riskLevel: "low",
        conflictsAvoided: Math.max(1, overloadedTeams.length)
      },
      {
        label: "Alternative: Start Earlier",
        startDate: formatDate(altStart),
        endDate: formatDate(altEnd),
        rationale:
          "Starting 1 month earlier could complete before other major initiatives begin, though may require faster ramp-up.",
        riskLevel: "medium",
        conflictsAvoided: Math.max(0, overloadedTeams.length - 1)
      }
    ],
    currentTimingAssessment: {
      riskLevel: overloadedTeams.length >= 2 ? "high" : overloadedTeams.length === 1 ? "medium" : "low",
      conflictCount: overloadedTeams.length,
      overloadedTeams,
      recommendation:
        overloadedTeams.length > 0
          ? `Consider shifting timing to reduce load on ${overloadedTeams.join(", ")}.`
          : "Current timing is viable with manageable team load."
    }
  };
}

async function suggestTiming(initiatives, targetInitiativeId, loadMatrix) {
  if (isMockAiEnabled()) {
    return buildMockTimingSuggestions(initiatives, targetInitiativeId, loadMatrix);
  }

  const portfolioSummary = summarisePortfolioForTiming(initiatives, targetInitiativeId);
  const lowLoadWindows = findLowLoadWindows(loadMatrix, portfolioSummary.targetInitiative?.impactedTeams || []);

  const systemPrompt = `You are a change management timing advisor. Analyze the portfolio of initiatives and suggest optimal timing windows for the target initiative to minimize conflicts and team overload.

Consider:
- Team capacity and current load across months
- Overlap with other initiatives affecting the same teams
- The duration the initiative needs (preserve the gap between start and end)
- Practical constraints (don't suggest dates in the past)

Today's date is ${new Date().toISOString().slice(0, 10)}.
Load scores: 0-3 = low, 4-6 = medium, 7-10 = high/overloaded.`;

  const userMessage = `Analyze timing for this initiative and suggest better windows:

TARGET INITIATIVE:
${JSON.stringify(portfolioSummary.targetInitiative, null, 2)}

OTHER INITIATIVES IN PORTFOLIO:
${JSON.stringify(portfolioSummary.otherInitiatives, null, 2)}

TEAM LOAD BY MONTH (for target's teams):
${JSON.stringify(lowLoadWindows, null, 2)}

Provide 1-3 alternative timing suggestions that would reduce conflicts and team overload.`;

  const response = await callClaude({
    model: MODELS.HAIKU,
    system: systemPrompt,
    messages: [{ role: "user", content: userMessage }],
    tools: [SUGGEST_TIMING_TOOL],
    tool_choice: { type: "tool", name: "suggest_timing" },
    max_tokens: 1500
  });

  // Normalize the response from snake_case to camelCase
  return {
    analysisSummary: response.analysis_summary,
    suggestions: response.suggestions.map((s) => ({
      label: s.label,
      startDate: s.start_date,
      endDate: s.end_date,
      rationale: s.rationale,
      riskLevel: s.risk_level,
      conflictsAvoided: s.conflicts_avoided
    })),
    currentTimingAssessment: {
      riskLevel: response.current_timing_assessment.risk_level,
      conflictCount: response.current_timing_assessment.conflict_count,
      overloadedTeams: response.current_timing_assessment.overloaded_teams,
      recommendation: response.current_timing_assessment.recommendation
    }
  };
}

export { suggestTiming };
