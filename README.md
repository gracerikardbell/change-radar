# AI-Powered Change Orchestration Engine

## Prerequisites

- Node.js 20+
- npm
- Anthropic API key (optional when `MOCK_AI=true`)
- Port 3000 available
- Optional Claude model overrides via `CLAUDE_HAIKU_MODEL` and `CLAUDE_SONNET_MODEL`

## Setup

1. Install dependencies:

   ```powershell
   npm install
   ```

   If a previous install failed, remove the partial `node_modules` folder first and then rerun `npm install`.

2. Copy the environment template and set credentials:

   ```powershell
   Copy-Item .env.example .env
   ```

3. Populate `.env`:

   ```text
   ANTHROPIC_API_KEY=sk-ant-...
   PORT=3000
   DB_PATH=data\change.db
   CLAUDE_HAIKU_MODEL=
   CLAUDE_SONNET_MODEL=
   MOCK_AI=false
   ```

   Leave `CLAUDE_HAIKU_MODEL` and `CLAUDE_SONNET_MODEL` blank to use the built-in defaults. Set `MOCK_AI=true` if you want a deterministic local demo path for both initiative normalisation and portfolio analysis without live Claude calls. `DB_PATH` is optional and defaults to `data\change.db`.

4. Seed demo data:

   ```powershell
   node data/seed.js
   ```

5. Start the server:

   ```powershell
   node src/server.js
   ```

6. Open `http://localhost:3000`.

## Demo walkthrough

1. Review the summary banner and heatmap.
2. Inspect portfolio conflicts and recommendations.
3. Submit a new initiative from the intake form.
4. Simulate a date move and review the updated heatmap.
5. Save or reset the simulation.

## Tests

```powershell
node --test tests/config.test.js tests/normaliser.test.js tests/scoringEngine.test.js tests/conflictDetector.test.js tests/simulationEngine.test.js tests/analyser.test.js tests/routeHelpers.test.js tests/hashPortfolio.test.js tests/integration.test.js
```

## Known issues

- The dashboard depends on CDN delivery for Alpine, Tailwind, and ApexCharts.
- `public/vendor/apexcharts.min.js` is a placeholder fallback that prevents a 404 if the ApexCharts CDN is unavailable; replace it with a vendored ApexCharts build before an offline demo.
- Live Claude calls still require a valid Anthropic API key when `MOCK_AI=false`.
