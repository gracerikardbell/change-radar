import express from "express";
import { PREDEFINED_TEAMS } from "../config/teams.js";
import {
  getAllInitiatives,
  insertInitiative,
  updateNormalisationResult
} from "../models/initiative.js";
import { normaliseInitiative } from "../services/normaliser.js";

const initiativesRouter = express.Router();
const allowedTeams = new Set(PREDEFINED_TEAMS.map((team) => team.slug));
const allowedStages = new Set(["planning", "in-flight", "embedding"]);
const MIN_SUPPORTED_YEAR = 2000;
const MAX_SUPPORTED_YEAR = 2100;

function isValidIsoDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const year = Number(value.slice(0, 4));

  if (!Number.isInteger(year) || year < MIN_SUPPORTED_YEAR || year > MAX_SUPPORTED_YEAR) {
    return false;
  }

  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function validateInitiativePayload(payload) {
  const errors = {};

  if (!payload.name?.trim()) {
    errors.name = "Name is required.";
  }

  if (!payload.businessUnit?.trim()) {
    errors.businessUnit = "Business unit is required.";
  }

  if (!Array.isArray(payload.impactedTeams) || payload.impactedTeams.length === 0) {
    errors.impactedTeams = "Select at least one impacted team.";
  } else if (payload.impactedTeams.some((team) => !allowedTeams.has(team))) {
    errors.impactedTeams = "Impacted teams must come from the predefined team list.";
  }

  if (!Number.isInteger(payload.peopleAffected) || payload.peopleAffected <= 0) {
    errors.peopleAffected = "People affected must be a positive integer.";
  }

  if (!payload.startDate) {
    errors.startDate = "Start date is required.";
  } else if (!isValidIsoDate(payload.startDate)) {
    errors.startDate = "Start date must be a valid YYYY-MM-DD date.";
  }

  if (!payload.endDate) {
    errors.endDate = "End date is required.";
  } else if (!isValidIsoDate(payload.endDate)) {
    errors.endDate = "End date must be a valid YYYY-MM-DD date.";
  }

  if (
    payload.startDate &&
    payload.endDate &&
    isValidIsoDate(payload.startDate) &&
    isValidIsoDate(payload.endDate) &&
    payload.endDate < payload.startDate
  ) {
    errors.endDate = "End date must be on or after start date.";
  }

  if (!allowedStages.has(payload.stage)) {
    errors.stage = "Stage must be planning, in-flight, or embedding.";
  }

  return errors;
}

initiativesRouter.get("/teams", (_request, response) => {
  response.json({ teams: PREDEFINED_TEAMS });
});

initiativesRouter.post("/initiatives", async (request, response, next) => {
  try {
    const payload = {
      name: request.body.name?.trim() ?? "",
      businessUnit: request.body.businessUnit?.trim() ?? "",
      impactedTeams: Array.isArray(request.body.impactedTeams) ? request.body.impactedTeams : [],
      peopleAffected: Number(request.body.peopleAffected),
      startDate: request.body.startDate ?? "",
      endDate: request.body.endDate ?? "",
      stage: request.body.stage ?? ""
    };

    const errors = validateInitiativePayload(payload);

    if (Object.keys(errors).length > 0) {
      response.status(400).json({ error: true, errors });
      return;
    }

    const initiative = insertInitiative({
      ...payload,
      rawInput: request.body,
      normalisationStatus: "normalising"
    });

    response.status(201).json({ initiative });

    void (async () => {
      try {
        const normalised = await normaliseInitiative(request.body);

        if (normalised.status === "failed") {
          updateNormalisationResult(initiative.id, "failed", null, normalised.error);
          return;
        }

        updateNormalisationResult(initiative.id, "normalised", normalised, null);
      } catch (error) {
        updateNormalisationResult(
          initiative.id,
          "failed",
          null,
          error instanceof Error ? error.message : "Normalisation failed."
        );
      }
    })();
  } catch (error) {
    next(error);
  }
});

initiativesRouter.get("/initiatives", (_request, response, next) => {
  try {
    response.json({ initiatives: getAllInitiatives() });
  } catch (error) {
    next(error);
  }
});

export { initiativesRouter, isValidIsoDate, validateInitiativePayload };
