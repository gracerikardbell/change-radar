import { PREDEFINED_TEAMS } from "../src/config/teams.js";
import { db } from "../src/db/database.js";
import { insertInitiative } from "../src/models/initiative.js";

const TEAM_LOOKUP = new Map(PREDEFINED_TEAMS.map((team) => [team.slug, team.label]));

const seedInitiatives = [
  {
    name: "SAP Finance Rollout",
    businessUnit: "Finance",
    impactedTeams: ["finance", "operations"],
    peopleAffected: 240,
    startDate: "2026-05-01",
    endDate: "2026-08-31",
    stage: "in-flight"
  },
  {
    name: "CRM Workflow Refresh",
    businessUnit: "Commercial",
    impactedTeams: ["sales", "customer-success", "operations"],
    peopleAffected: 180,
    startDate: "2026-06-01",
    endDate: "2026-09-30",
    stage: "in-flight"
  },
  {
    name: "HR Policy Refresh",
    businessUnit: "People",
    impactedTeams: ["people-ops", "legal"],
    peopleAffected: 110,
    startDate: "2026-06-01",
    endDate: "2026-08-31",
    stage: "embedding"
  },
  {
    name: "Finance Policy Refresh",
    businessUnit: "Finance",
    impactedTeams: ["finance", "operations"],
    peopleAffected: 160,
    startDate: "2026-06-01",
    endDate: "2026-09-30",
    stage: "in-flight"
  },
  {
    name: "Platform Migration",
    businessUnit: "Technology",
    impactedTeams: ["engineering", "operations"],
    peopleAffected: 260,
    startDate: "2026-06-01",
    endDate: "2026-10-31",
    stage: "in-flight"
  },
  {
    name: "Service Desk AI Pilot",
    businessUnit: "Operations",
    impactedTeams: ["operations", "customer-success", "engineering"],
    peopleAffected: 150,
    startDate: "2026-07-01",
    endDate: "2026-09-30",
    stage: "in-flight"
  },
  {
    name: "Vendor Contract Renewal",
    businessUnit: "Corporate",
    impactedTeams: ["legal", "procurement", "operations"],
    peopleAffected: 130,
    startDate: "2026-08-01",
    endDate: "2026-10-31",
    stage: "in-flight"
  },
  {
    name: "Warehouse Automation",
    businessUnit: "Operations",
    impactedTeams: ["operations", "procurement", "engineering"],
    peopleAffected: 220,
    startDate: "2026-07-01",
    endDate: "2026-09-30",
    stage: "in-flight"
  }
];

function buildNormalisedPayload(initiative) {
  return {
    standardisedName: initiative.name,
    standardisedStage: initiative.stage,
    extractedTeams: initiative.impactedTeams.map((team) => TEAM_LOOKUP.get(team) ?? team),
    changeTypeTags: [initiative.businessUnit.toLowerCase(), "change"],
    summary: `${initiative.name} affecting ${initiative.impactedTeams.length} teams`
  };
}

db.exec(`
  DELETE FROM analysis_cache;
  DELETE FROM initiatives;
`);

for (const initiative of seedInitiatives) {
  insertInitiative({
    ...initiative,
    rawInput: initiative,
    normalisationStatus: "normalised",
    normalised: buildNormalisedPayload(initiative),
    normalisationError: null
  });
}

console.log(`Seeded ${seedInitiatives.length} initiatives into data/change.db`);
