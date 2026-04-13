import { strict as assert } from "node:assert";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");

async function loadBrowserApp() {
  const html = await readFile(path.join(projectRoot, "public", "index.html"), "utf8");
  const match = html.match(/<script>\s*([\s\S]*?)\s*<\/script>\s*<\/body>/);

  if (!match) {
    throw new Error("Could not locate the inline browser app script.");
  }

  const heatmapContainer = { innerHTML: "" };
  const chartInstances = [];

  class FakeApexCharts {
    constructor(element, options) {
      this.element = element;
      this.options = options;
      this.updatedSeries = [];
      this.destroyed = false;
      this.rendered = false;
      chartInstances.push(this);
    }

    render() {
      this.rendered = true;
    }

    updateSeries(series) {
      this.updatedSeries.push(series);
    }

    destroy() {
      this.destroyed = true;
    }
  }

  const context = {
    console,
    ApexCharts: FakeApexCharts,
    document: {
      getElementById(id) {
        if (id !== "heatmap-container") {
          throw new Error(`Unexpected element lookup: ${id}`);
        }

        return heatmapContainer;
      }
    },
    window: {
      clearTimeout() {},
      setTimeout(_callback) {
        return 1;
      },
      requestAnimationFrame(callback) {
        callback();
        return 1;
      },
      ApexCharts: FakeApexCharts
    }
  };

  context.window.window = context.window;
  context.window.document = context.document;
  context.document.defaultView = context.window;
  vm.createContext(context);
  vm.runInContext(match[1], context);

  if (typeof context.appData !== "function") {
    throw new Error("The inline browser app did not define appData().");
  }

  return {
    app: context.appData(),
    chartInstances,
    heatmapContainer
  };
}

test("renderHeatmap creates, updates, and clears an ApexCharts heatmap", async () => {
  const { app, chartInstances, heatmapContainer } = await loadBrowserApp();

  app.renderHeatmap({
    engineering: {
      "2026-06": 7.2,
      "2026-07": 5.1
    },
    operations: {
      "2026-06": 3.4,
      "2026-07": 4.2
    }
  });

  assert.equal(chartInstances.length, 1);
  assert.equal(chartInstances[0].rendered, true);
  assert.deepEqual(JSON.parse(JSON.stringify(chartInstances[0].options.series)), [
    {
      name: "engineering",
      data: [
        { x: "2026-06", y: 7.2 },
        { x: "2026-07", y: 5.1 }
      ]
    },
    {
      name: "operations",
      data: [
        { x: "2026-06", y: 3.4 },
        { x: "2026-07", y: 4.2 }
      ]
    }
  ]);

  app.renderHeatmap({
    engineering: {
      "2026-08": 6.5
    }
  });

  assert.equal(chartInstances[0].updatedSeries.length, 1);
  assert.deepEqual(JSON.parse(JSON.stringify(chartInstances[0].updatedSeries[0])), [
    {
      name: "engineering",
      data: [{ x: "2026-08", y: 6.5 }]
    }
  ]);

  app.renderHeatmap({});

  assert.equal(chartInstances[0].destroyed, true);
  assert.match(heatmapContainer.innerHTML, /No load data available yet\./);
});

test("refreshRecommendations keeps last-good recommendations when live analysis fails", async () => {
  const { app, chartInstances } = await loadBrowserApp();

  app.recommendations = [
    {
      rank: 1,
      action: "Keep current plan",
      reason: "Fallback recommendation",
      expectedRiskReduction: "Retains the previous guidance.",
      confidence: "medium"
    }
  ];
  app.nextFrame = async () => {};
  app.requestJson = async (url) => {
    if (url === "/api/dashboard") {
      return {
        ok: false,
        status: 502,
        payload: {
          error: true,
          message: "ANTHROPIC_API_KEY is not configured.",
          analysisStage: "error",
          fromCache: false,
          summary: {
            initiativeCount: 2,
            highLoadTeamCount: 1,
            conflictCount: 1
          },
          loadMatrix: {
            engineering: {
              "2026-06": 8.1
            }
          },
          conflicts: [
            {
              id: "conflict-1",
              initiativeIds: [1, 2],
              initiativeNames: ["One", "Two"],
              affectedTeams: ["engineering"],
              overlapMonths: ["2026-06"],
              severity: "high"
            }
          ],
          recommendations: []
        }
      };
    }

    if (url === "/api/initiatives") {
      return {
        ok: true,
        status: 200,
        payload: {
          initiatives: [
            {
              id: 1,
              name: "One",
              businessUnit: "Finance",
              impactedTeams: ["engineering"],
              peopleAffected: 120,
              startDate: "2026-06-01",
              endDate: "2026-06-30",
              stage: "planning",
              normalisationStatus: "failed"
            }
          ]
        }
      };
    }

    throw new Error(`Unexpected request: ${url}`);
  };

  await app.refreshRecommendations();

  assert.equal(app.analysisStage, "error");
  assert.equal(app.recommendationError, "ANTHROPIC_API_KEY is not configured.");
  assert.equal(app.toast.visible, true);
  assert.equal(app.toast.type, "error");
  assert.equal(app.initiatives.length, 1);
  assert.equal(app.conflicts.length, 1);
  assert.equal(app.summary.conflictCount, 1);
  assert.equal(app.recommendations.length, 1);
  assert.equal(app.recommendations[0].action, "Keep current plan");
  assert.equal(chartInstances.length, 1);
  assert.equal(chartInstances[0].rendered, true);
});