import { spawn } from "node:child_process";
import { once } from "node:events";
import { strict as assert } from "node:assert";
import { mkdtemp, rm } from "node:fs/promises";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import Database from "better-sqlite3";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");

function createNodeProcess(args, env) {
  const child = spawn(process.execPath, args, {
    cwd: projectRoot,
    env,
    stdio: ["ignore", "pipe", "pipe"]
  });

  let stdout = "";
  let stderr = "";

  child.stdout.on("data", (chunk) => {
    stdout += chunk.toString();
  });

  child.stderr.on("data", (chunk) => {
    stderr += chunk.toString();
  });

  return { child, getOutput: () => ({ stdout, stderr }) };
}

function delay(milliseconds) {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
}

async function waitForCondition(check, timeoutMs = 2000) {
  const startedAt = Date.now();

  while (Date.now() - startedAt < timeoutMs) {
    const result = await check();

    if (result) {
      return result;
    }

    await delay(50);
  }

  throw new Error("Timed out waiting for the expected condition.");
}

async function getAvailablePort() {
  const server = net.createServer();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  server.close();
  await once(server, "close");

  if (!address || typeof address === "string") {
    throw new Error("Could not determine a free TCP port.");
  }

  return address.port;
}

async function runNodeScript(scriptPath, env) {
  const { child, getOutput } = createNodeProcess([scriptPath], env);
  const [code] = await once(child, "exit");
  const { stdout, stderr } = getOutput();

  if (code !== 0) {
    throw new Error(`Node script failed (${scriptPath}).\nSTDOUT:\n${stdout}\nSTDERR:\n${stderr}`);
  }
}

async function waitForServer(baseUrl, child, getOutput) {
  const startedAt = Date.now();

  while (Date.now() - startedAt < 5000) {
    if (child.exitCode != null) {
      const { stdout, stderr } = getOutput();
      throw new Error(`Server exited before becoming ready.\nSTDOUT:\n${stdout}\nSTDERR:\n${stderr}`);
    }

    try {
      const response = await fetch(`${baseUrl}/api/health`);

      if (response.ok) {
        return;
      }
    } catch {
      // Ignore connection failures until the retry window expires.
    }

    await delay(100);
  }

  const { stdout, stderr } = getOutput();
  throw new Error(`Server did not become ready.\nSTDOUT:\n${stdout}\nSTDERR:\n${stderr}`);
}

async function stopServer(child) {
  if (child.exitCode != null) {
    return;
  }

  child.kill();
  await once(child, "exit");
}

async function requestJson(baseUrl, pathname, options = {}) {
  const response = await fetch(`${baseUrl}${pathname}`, options);
  const payload = await response.json();

  return { status: response.status, ok: response.ok, payload };
}

async function withTestServer(options, run) {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), "ai-powered-change-"));
  const dbPath = path.join(tempDir, "change.db");
  const port = await getAvailablePort();
  const env = {
    ...process.env,
    DB_PATH: dbPath,
    MOCK_AI: "true",
    PORT: String(port),
    ANTHROPIC_API_KEY: "",
    ...(options.envOverrides ?? {})
  };
  const baseUrl = `http://127.0.0.1:${port}`;
  let db;
  let child = null;
  let getOutput = () => ({ stdout: "", stderr: "" });

  try {
    if (options.seed) {
      await runNodeScript("data/seed.js", env);
    }

    const serverProcess = createNodeProcess(["src/server.js"], env);
    child = serverProcess.child;
    getOutput = serverProcess.getOutput;

    await waitForServer(baseUrl, child, getOutput);
    db = new Database(dbPath);
    await run({ baseUrl, db });
  } finally {
    db?.close();
    if (child) {
      await stopServer(child);
    }
    await rm(tempDir, { recursive: true, force: true });
  }
}

test("health endpoint reports a connected database and schema exists", async () => {
  await withTestServer({ seed: false }, async ({ baseUrl, db }) => {
    const result = await requestJson(baseUrl, "/api/health");
    const tables = db
      .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name IN ('initiatives', 'analysis_cache') ORDER BY name")
      .all()
      .map((row) => row.name);

    assert.equal(result.status, 200);
    assert.deepEqual(result.payload, {
      status: "ok",
      db: "connected"
    });
    assert.deepEqual(tables, ["analysis_cache", "initiatives"]);
  });
});

test("teams endpoint returns the predefined catalog", async () => {
  await withTestServer({ seed: false }, async ({ baseUrl }) => {
    const result = await requestJson(baseUrl, "/api/teams");
    const teamSlugs = result.payload.teams.map((team) => team.slug);

    assert.equal(result.status, 200);
    assert.equal(result.payload.teams.length, 8);
    assert.deepEqual(teamSlugs, [
      "engineering",
      "operations",
      "finance",
      "people-ops",
      "sales",
      "customer-success",
      "legal",
      "procurement"
    ]);
  });
});

test("invalid initiative submissions return validation errors and do not write rows", async () => {
  await withTestServer({ seed: false }, async ({ baseUrl, db }) => {
    const result = await requestJson(baseUrl, "/api/initiatives", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name: " ",
        businessUnit: "",
        impactedTeams: ["unknown-team"],
        peopleAffected: 0,
        startDate: "2026-07-01",
        endDate: "2026-06-01",
        stage: "invalid"
      })
    });
    const rowCount = db.prepare("SELECT COUNT(*) AS count FROM initiatives").get().count;

    assert.equal(result.status, 400);
    assert.equal(result.payload.error, true);
    assert.equal(result.payload.errors.name, "Name is required.");
    assert.equal(
      result.payload.errors.impactedTeams,
      "Impacted teams must come from the predefined team list."
    );
    assert.equal(result.payload.errors.peopleAffected, "People affected must be a positive integer.");
    assert.equal(result.payload.errors.endDate, "End date must be on or after start date.");
    assert.equal(result.payload.errors.stage, "Stage must be planning, in-flight, or embedding.");
    assert.equal(rowCount, 0);
  });
});

test("valid initiative submissions normalise successfully in mock mode", async () => {
  await withTestServer({ seed: false }, async ({ baseUrl, db }) => {
    const create = await requestJson(baseUrl, "/api/initiatives", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name: "Quarterly ERP Rollout",
        businessUnit: "Finance Operations",
        impactedTeams: ["finance", "operations"],
        peopleAffected: 120,
        startDate: "2026-07-01",
        endDate: "2026-08-31",
        stage: "planning"
      })
    });
    const initiative = await waitForCondition(async () => {
      const result = await requestJson(baseUrl, "/api/initiatives");
      return result.payload.initiatives.find(
        (entry) => entry.name === "Quarterly ERP Rollout" && entry.normalisationStatus === "normalised"
      );
    });
    const rowCount = db.prepare("SELECT COUNT(*) AS count FROM initiatives").get().count;

    assert.equal(create.status, 201);
    assert.equal(create.payload.initiative.normalisationStatus, "normalising");
    assert.equal(rowCount, 1);
    assert.deepEqual(initiative.normalised, {
      standardisedName: "Quarterly ERP Rollout",
      standardisedStage: "planning",
      extractedTeams: ["Finance", "Operations"],
      changeTypeTags: ["finance-operations", "change"],
      summary: "Quarterly ERP Rollout affecting 2 teams"
    });
  });
});

test("live normalisation failures do not block initiative persistence", async () => {
  await withTestServer(
    {
      seed: false,
      envOverrides: {
        MOCK_AI: "false",
        ANTHROPIC_API_KEY: ""
      }
    },
    async ({ baseUrl, db }) => {
      const create = await requestJson(baseUrl, "/api/initiatives", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: "Quarterly ERP Rollout",
          businessUnit: "Finance Operations",
          impactedTeams: ["finance", "operations"],
          peopleAffected: 120,
          startDate: "2026-07-01",
          endDate: "2026-08-31",
          stage: "planning"
        })
      });
      const initiative = await waitForCondition(async () => {
        const result = await requestJson(baseUrl, "/api/initiatives");
        return result.payload.initiatives.find(
          (entry) =>
            entry.name === "Quarterly ERP Rollout" && entry.normalisationStatus === "failed"
        );
      });
      const stored = db
        .prepare("SELECT normalisation_status, normalisation_error FROM initiatives WHERE id = ?")
        .get(initiative.id);

      assert.equal(create.status, 201);
      assert.equal(create.payload.initiative.normalisationStatus, "normalising");
      assert.equal(initiative.normalisationStatus, "failed");
      assert.equal(initiative.normalisationError, "ANTHROPIC_API_KEY is not configured.");
      assert.equal(stored.normalisation_status, "failed");
      assert.equal(stored.normalisation_error, "ANTHROPIC_API_KEY is not configured.");
    }
  );
});

test("dashboard uses mock analysis and serves cached results on the second identical request", async () => {
  await withTestServer({ seed: true }, async ({ baseUrl, db }) => {
    const first = await requestJson(baseUrl, "/api/dashboard");
    const second = await requestJson(baseUrl, "/api/dashboard");
    const cacheRowCount = db.prepare("SELECT COUNT(*) AS count FROM analysis_cache").get().count;

    assert.equal(first.status, 200);
    assert.equal(first.payload.analysisStage, "done");
    assert.equal(first.payload.fromCache, false);
    assert.equal(first.payload.summary.initiativeCount, 8);
    assert.ok(first.payload.conflicts.length > 0);
    assert.ok(first.payload.recommendations.length > 0);

    assert.equal(second.status, 200);
    assert.equal(second.payload.analysisStage, "done");
    assert.equal(second.payload.fromCache, true);
    assert.deepEqual(second.payload.summary, first.payload.summary);
    assert.equal(cacheRowCount, 1);
  });
});

test("dashboard returns degraded data when live analysis fails", async () => {
  await withTestServer(
    {
      seed: true,
      envOverrides: {
        MOCK_AI: "false",
        ANTHROPIC_API_KEY: ""
      }
    },
    async ({ baseUrl, db }) => {
      const result = await requestJson(baseUrl, "/api/dashboard");
      const cacheRowCount = db.prepare("SELECT COUNT(*) AS count FROM analysis_cache").get().count;

      assert.equal(result.status, 502);
      assert.equal(result.payload.error, true);
      assert.equal(result.payload.analysisStage, "error");
      assert.equal(result.payload.fromCache, false);
      assert.equal(result.payload.message, "ANTHROPIC_API_KEY is not configured.");
      assert.ok(result.payload.summary.initiativeCount > 0);
      assert.ok(result.payload.conflicts.length > 0);
      assert.deepEqual(result.payload.recommendations, []);
      assert.equal(cacheRowCount, 0);
    }
  );
});

test("saving a simulated schedule reuses the simulated cached analysis", async () => {
  await withTestServer({ seed: true }, async ({ baseUrl, db }) => {
    const baseline = await requestJson(baseUrl, "/api/dashboard");

    const simulation = await requestJson(baseUrl, "/api/simulate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        initiativeId: 1,
        simStartDate: "2026-10-01",
        simEndDate: "2026-11-30"
      })
    });
    const afterSimulation = db
      .prepare("SELECT start_date, end_date, sim_start_date, sim_end_date FROM initiatives WHERE id = 1")
      .get();
    const simulatedDashboard = await requestJson(baseUrl, "/api/dashboard");
    const cacheBeforeSave = db.prepare("SELECT COUNT(*) AS count FROM analysis_cache").get().count;

    const save = await requestJson(baseUrl, "/api/initiatives/1/save-simulation", {
      method: "POST"
    });
    const savedDashboard = await requestJson(baseUrl, "/api/dashboard");
    const afterSave = db
      .prepare("SELECT start_date, end_date, sim_start_date, sim_end_date FROM initiatives WHERE id = 1")
      .get();
    const cacheAfterSave = db.prepare("SELECT COUNT(*) AS count FROM analysis_cache").get().count;

    assert.equal(baseline.payload.fromCache, false);
    assert.equal(simulation.status, 200);
    assert.equal(simulation.payload.analysisPending, true);
    assert.equal(afterSimulation.start_date, "2026-05-01");
    assert.equal(afterSimulation.end_date, "2026-07-31");
    assert.equal(afterSimulation.sim_start_date, "2026-10-01");
    assert.equal(afterSimulation.sim_end_date, "2026-11-30");
    assert.equal(simulatedDashboard.status, 200);
    assert.equal(simulatedDashboard.payload.fromCache, false);
    assert.equal(cacheBeforeSave, 2);

    assert.equal(save.status, 200);
    assert.equal(save.payload.initiative.startDate, "2026-10-01");
    assert.equal(save.payload.initiative.endDate, "2026-11-30");
    assert.equal(save.payload.initiative.simStartDate, null);
    assert.equal(save.payload.initiative.simEndDate, null);
    assert.equal(afterSave.start_date, "2026-10-01");
    assert.equal(afterSave.end_date, "2026-11-30");
    assert.equal(afterSave.sim_start_date, null);
    assert.equal(afterSave.sim_end_date, null);
    assert.equal(savedDashboard.status, 200);
    assert.equal(savedDashboard.payload.fromCache, true);
    assert.equal(cacheAfterSave, 2);
  });
});

test("resetting a simulated schedule reuses the original cached analysis", async () => {
  await withTestServer({ seed: true }, async ({ baseUrl, db }) => {
    const baseline = await requestJson(baseUrl, "/api/dashboard");
    await requestJson(baseUrl, "/api/simulate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        initiativeId: 1,
        simStartDate: "2026-10-01",
        simEndDate: "2026-11-30"
      })
    });
    const simulatedDashboard = await requestJson(baseUrl, "/api/dashboard");

    const reset = await requestJson(baseUrl, "/api/initiatives/1/reset-simulation", {
      method: "POST"
    });
    const resetDashboard = await requestJson(baseUrl, "/api/dashboard");
    const afterReset = db
      .prepare("SELECT start_date, end_date, sim_start_date, sim_end_date FROM initiatives WHERE id = 1")
      .get();
    const cacheAfterReset = db.prepare("SELECT COUNT(*) AS count FROM analysis_cache").get().count;

    assert.equal(baseline.payload.fromCache, false);
    assert.equal(simulatedDashboard.payload.fromCache, false);
    assert.equal(reset.status, 200);
    assert.equal(reset.payload.initiative.startDate, "2026-05-01");
    assert.equal(reset.payload.initiative.endDate, "2026-07-31");
    assert.equal(reset.payload.initiative.simStartDate, null);
    assert.equal(reset.payload.initiative.simEndDate, null);
    assert.equal(afterReset.start_date, "2026-05-01");
    assert.equal(afterReset.end_date, "2026-07-31");
    assert.equal(afterReset.sim_start_date, null);
    assert.equal(afterReset.sim_end_date, null);
    assert.equal(resetDashboard.status, 200);
    assert.equal(resetDashboard.payload.fromCache, true);
    assert.equal(cacheAfterReset, 2);
  });
});
