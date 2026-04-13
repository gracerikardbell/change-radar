import { db } from "../db/database.js";

function parseJson(value, fallback) {
  if (value == null) {
    return fallback;
  }

  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

function mapRow(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    name: row.name,
    businessUnit: row.business_unit,
    impactedTeams: parseJson(row.impacted_teams, []),
    peopleAffected: row.people_affected,
    startDate: row.start_date,
    endDate: row.end_date,
    stage: row.stage,
    normalisationStatus: row.normalisation_status,
    normalised: parseJson(row.normalised, null),
    normalisationError: row.normalisation_error,
    simStartDate: row.sim_start_date,
    simEndDate: row.sim_end_date,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

const insertStatement = db.prepare(`
  INSERT INTO initiatives (
    name,
    business_unit,
    impacted_teams,
    people_affected,
    start_date,
    end_date,
    stage,
    raw_input,
    normalisation_status,
    normalised,
    normalisation_error,
    sim_start_date,
    sim_end_date,
    created_at,
    updated_at
  ) VALUES (
    @name,
    @businessUnit,
    @impactedTeams,
    @peopleAffected,
    @startDate,
    @endDate,
    @stage,
    @rawInput,
    @normalisationStatus,
    @normalised,
    @normalisationError,
    @simStartDate,
    @simEndDate,
    @createdAt,
    @updatedAt
  )
`);

const getAllStatement = db.prepare(`
  SELECT *
  FROM initiatives
  ORDER BY id
`);

const getByIdStatement = db.prepare(`
  SELECT *
  FROM initiatives
  WHERE id = ?
`);

const updateSimDatesStatement = db.prepare(`
  UPDATE initiatives
  SET sim_start_date = @simStartDate,
      sim_end_date = @simEndDate,
      updated_at = @updatedAt
  WHERE id = @id
`);

const saveSimDatesStatement = db.prepare(`
  UPDATE initiatives
  SET start_date = COALESCE(sim_start_date, start_date),
      end_date = COALESCE(sim_end_date, end_date),
      sim_start_date = NULL,
      sim_end_date = NULL,
      updated_at = @updatedAt
  WHERE id = @id
`);

const clearSimDatesStatement = db.prepare(`
  UPDATE initiatives
  SET sim_start_date = NULL,
      sim_end_date = NULL,
      updated_at = @updatedAt
  WHERE id = @id
`);

const updateNormalisationStatement = db.prepare(`
  UPDATE initiatives
  SET normalisation_status = @status,
      normalised = @normalised,
      normalisation_error = @error,
      updated_at = @updatedAt
  WHERE id = @id
`);

function insertInitiative(data) {
  const now = new Date().toISOString();
  const result = insertStatement.run({
    name: data.name,
    businessUnit: data.businessUnit,
    impactedTeams: JSON.stringify(data.impactedTeams),
    peopleAffected: data.peopleAffected,
    startDate: data.startDate,
    endDate: data.endDate,
    stage: data.stage,
    rawInput: JSON.stringify(data.rawInput ?? data),
    normalisationStatus: data.normalisationStatus ?? "submitted",
    normalised: data.normalised ? JSON.stringify(data.normalised) : null,
    normalisationError: data.normalisationError ?? null,
    simStartDate: data.simStartDate ?? null,
    simEndDate: data.simEndDate ?? null,
    createdAt: now,
    updatedAt: now
  });

  return getInitiativeById(result.lastInsertRowid);
}

function getAllInitiatives() {
  return getAllStatement.all().map(mapRow);
}

function getInitiativeById(id) {
  return mapRow(getByIdStatement.get(id));
}

function updateSimDates(id, simStart, simEnd) {
  updateSimDatesStatement.run({
    id,
    simStartDate: simStart,
    simEndDate: simEnd,
    updatedAt: new Date().toISOString()
  });

  return getInitiativeById(id);
}

function saveSimDates(id) {
  saveSimDatesStatement.run({
    id,
    updatedAt: new Date().toISOString()
  });

  return getInitiativeById(id);
}

function clearSimDates(id) {
  clearSimDatesStatement.run({
    id,
    updatedAt: new Date().toISOString()
  });

  return getInitiativeById(id);
}

function updateNormalisationResult(id, status, normalised, error) {
  updateNormalisationStatement.run({
    id,
    status,
    normalised: normalised ? JSON.stringify(normalised) : null,
    error: error ?? null,
    updatedAt: new Date().toISOString()
  });

  return getInitiativeById(id);
}

export {
  clearSimDates,
  getAllInitiatives,
  getInitiativeById,
  insertInitiative,
  saveSimDates,
  updateNormalisationResult,
  updateSimDates
};
