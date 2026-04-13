import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getPort } from "./config/env.js";
import { db } from "./db/database.js";
import { dashboardRouter } from "./routes/dashboard.js";
import { initiativesRouter } from "./routes/initiatives.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.resolve(__dirname, "../public");

// The Anthropic API key is read from .env on the server only and never exposed to public assets.
void db.name;

const app = express();

app.use(express.json());
app.use(express.static(publicDir));
app.use("/api", initiativesRouter);
app.use("/api", dashboardRouter);

app.use((error, _request, response, next) => {
  if (response.headersSent) {
    next(error);
    return;
  }

  response.status(error.status ?? 500).json({
    error: true,
    message: error.message
  });
});

const port = getPort();

function startServer() {
  return app.listen(port, () => {
    console.log(`AI-powered change app listening on http://localhost:${port}`);
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  startServer();
}

export { app, startServer };
