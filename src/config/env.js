import "dotenv/config";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DEFAULT_PORT = 3000;
const DEFAULT_HAIKU_MODEL = "claude-3-5-haiku-20241022";
const DEFAULT_SONNET_MODEL = "claude-3-7-sonnet-20250219";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, "../..");
const DEFAULT_DB_PATH = path.join(PROJECT_ROOT, "data", "change.db");

function readTrimmed(env, name) {
  const value = env[name];

  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}

function parsePort(env) {
  const value = readTrimmed(env, "PORT");

  if (value == null) {
    return DEFAULT_PORT;
  }

  const port = Number(value);

  if (!Number.isInteger(port) || port <= 0) {
    throw new Error("PORT must be a positive integer.");
  }

  return port;
}

function resolveDbPath(env) {
  const value = readTrimmed(env, "DB_PATH");

  if (value == null) {
    return DEFAULT_DB_PATH;
  }

  return path.isAbsolute(value) ? value : path.resolve(PROJECT_ROOT, value);
}

function getAnthropicApiKey(env = process.env) {
  return readTrimmed(env, "ANTHROPIC_API_KEY");
}

function getPort(env = process.env) {
  return parsePort(env);
}

function getDbPath(env = process.env) {
  return resolveDbPath(env);
}

function getClaudeHaikuModel(env = process.env) {
  return readTrimmed(env, "CLAUDE_HAIKU_MODEL") ?? DEFAULT_HAIKU_MODEL;
}

function getClaudeSonnetModel(env = process.env) {
  return readTrimmed(env, "CLAUDE_SONNET_MODEL") ?? DEFAULT_SONNET_MODEL;
}

function isMockAiEnabled(env = process.env) {
  return readTrimmed(env, "MOCK_AI") === "true";
}

function buildConfig(env = process.env) {
  return {
    anthropicApiKey: getAnthropicApiKey(env),
    port: getPort(env),
    dbPath: getDbPath(env),
    claudeHaikuModel: getClaudeHaikuModel(env),
    claudeSonnetModel: getClaudeSonnetModel(env),
    mockAi: isMockAiEnabled(env)
  };
}

export {
  buildConfig,
  DEFAULT_DB_PATH,
  DEFAULT_HAIKU_MODEL,
  DEFAULT_PORT,
  DEFAULT_SONNET_MODEL,
  getAnthropicApiKey,
  getClaudeHaikuModel,
  getClaudeSonnetModel,
  getDbPath,
  getPort,
  isMockAiEnabled,
  PROJECT_ROOT
};
