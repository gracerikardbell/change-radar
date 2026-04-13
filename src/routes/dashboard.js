import express from "express";
import { isValidIsoDate } from "./initiatives.js";
import { detectConflicts } from "../services/conflictDetector.js";
import {
  clearSimDates,
  getAllInitiatives,
  getInitiativeById,
  saveSimDates,
  updateSimDates
} from "../models/initiative.js";
import { AnalysisError, getOrGenerateAnalysis } from "../services/analyser.js";
import { calculateLoadMatrix } from "../services/scoringEngine.js";
import { applySimulation } from "../services/simulationEngine.js";
import { suggestTiming } from "../services/timingAdvisor.js";

const dashboardRouter = express.Router();

function buildSummary(initiatives, loadMatrix, conflicts) {
  const highLoadTeamCount = Object.values(loadMatrix).filter((months) =>
    Object.values(months).some((score) => Number(score) >= 7)
  ).length;

  return {
    initiativeCount: initiatives.length,
    highLoadTeamCount,
    conflictCount: conflicts.length
  };
}

function validateSimulationBody(body) {
  const errors = {};

  if (!Number.isInteger(body.initiativeId)) {
    errors.initiativeId = "initiativeId must be an integer.";
  }

  if (!body.simStartDate) {
    errors.simStartDate = "Simulation start date is required.";
  } else if (!isValidIsoDate(body.simStartDate)) {
    errors.simStartDate = "Simulation start date must be a valid YYYY-MM-DD date.";
  }

  if (!body.simEndDate) {
    errors.simEndDate = "Simulation end date is required.";
  } else if (!isValidIsoDate(body.simEndDate)) {
    errors.simEndDate = "Simulation end date must be a valid YYYY-MM-DD date.";
  }

  if (
    body.simStartDate &&
    body.simEndDate &&
    isValidIsoDate(body.simStartDate) &&
    isValidIsoDate(body.simEndDate) &&
    body.simEndDate < body.simStartDate
  ) {
    errors.simEndDate = "Simulation end date must be on or after start date.";
  }

  return errors;
}

dashboardRouter.get("/health", (_request, response) => {
  response.json({
    status: "ok",
    db: "connected"
  });
});

dashboardRouter.get("/dashboard", async (_request, response, next) => {
  try {
    const initiatives = getAllInitiatives();
    const loadMatrix = calculateLoadMatrix(initiatives);
    const conflicts = detectConflicts(initiatives);
    const analysis = await getOrGenerateAnalysis(initiatives, loadMatrix, conflicts);

    response.json({
      analysisStage: "done",
      fromCache: analysis.fromCache,
      summary: buildSummary(initiatives, loadMatrix, analysis.conflicts),
      loadMatrix,
      conflicts: analysis.conflicts,
      recommendations: analysis.recommendations
    });
  } catch (error) {
    if (error instanceof AnalysisError) {
      const initiatives = getAllInitiatives();
      const loadMatrix = calculateLoadMatrix(initiatives);
      const conflicts = detectConflicts(initiatives);

      response.status(502).json({
        error: true,
        message: error.message,
        analysisStage: "error",
        fromCache: false,
        summary: buildSummary(initiatives, loadMatrix, conflicts),
        loadMatrix,
        conflicts,
        recommendations: []
      });
      return;
    }

    next(error);
  }
});

dashboardRouter.post("/simulate", (request, response, next) => {
  try {
    const body = {
      initiativeId: Number(request.body.initiativeId),
      simStartDate: request.body.simStartDate?.trim?.() ?? "",
      simEndDate: request.body.simEndDate?.trim?.() ?? ""
    };

    const errors = validateSimulationBody(body);

    if (Object.keys(errors).length > 0) {
      response.status(400).json({ error: true, errors });
      return;
    }

    const existing = getInitiativeById(body.initiativeId);

    if (!existing) {
      response.status(404).json({ error: true, message: "Initiative not found." });
      return;
    }

    updateSimDates(body.initiativeId, body.simStartDate, body.simEndDate);

    const simulatedInitiatives = applySimulation(getAllInitiatives(), body);
    const loadMatrix = calculateLoadMatrix(simulatedInitiatives);
    const conflicts = detectConflicts(simulatedInitiatives);

    response.json({
      analysisPending: true,
      loadMatrix,
      conflicts
    });
  } catch (error) {
    next(error);
  }
});

dashboardRouter.post("/initiatives/:id/save-simulation", (request, response, next) => {
  try {
    const id = Number(request.params.id);
    const existing = getInitiativeById(id);

    if (!existing) {
      response.status(404).json({ error: true, message: "Initiative not found." });
      return;
    }

    if (!existing.simStartDate || !existing.simEndDate) {
      response.status(409).json({ error: true, message: "No simulation exists to save." });
      return;
    }

    const initiative = saveSimDates(id);

    response.json({ initiative });
  } catch (error) {
    next(error);
  }
});

dashboardRouter.post("/initiatives/:id/reset-simulation", (request, response, next) => {
  try {
    const id = Number(request.params.id);
    const existing = getInitiativeById(id);

    if (!existing) {
      response.status(404).json({ error: true, message: "Initiative not found." });
      return;
    }

    const initiative = clearSimDates(id);

    response.json({ initiative });
  } catch (error) {
    next(error);
  }
});

dashboardRouter.post("/initiatives/:id/suggest-timing", async (request, response, next) => {
  try {
    const id = Number(request.params.id);
    const existing = getInitiativeById(id);

    if (!existing) {
      response.status(404).json({ error: true, message: "Initiative not found." });
      return;
    }

    const initiatives = getAllInitiatives();
    const loadMatrix = calculateLoadMatrix(initiatives);
    const suggestions = await suggestTiming(initiatives, id, loadMatrix);

    response.json(suggestions);
  } catch (error) {
    next(error);
  }
});

export { buildSummary, dashboardRouter, validateSimulationBody };
