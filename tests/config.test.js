import { strict as assert } from "node:assert";
import path from "node:path";
import test from "node:test";
import {
  buildConfig,
  DEFAULT_DB_PATH,
  DEFAULT_HAIKU_MODEL,
  DEFAULT_PORT,
  DEFAULT_SONNET_MODEL,
  PROJECT_ROOT
} from "../src/config/env.js";

test("buildConfig falls back to defaults when optional values are blank", () => {
  const config = buildConfig({
    PORT: "",
    DB_PATH: "   ",
    CLAUDE_HAIKU_MODEL: "",
    CLAUDE_SONNET_MODEL: " ",
    MOCK_AI: "",
    ANTHROPIC_API_KEY: " "
  });

  assert.equal(config.port, DEFAULT_PORT);
  assert.equal(config.dbPath, DEFAULT_DB_PATH);
  assert.equal(config.claudeHaikuModel, DEFAULT_HAIKU_MODEL);
  assert.equal(config.claudeSonnetModel, DEFAULT_SONNET_MODEL);
  assert.equal(config.mockAi, false);
  assert.equal(config.anthropicApiKey, null);
});

test("buildConfig trims overrides and resolves relative database paths from the project root", () => {
  const config = buildConfig({
    PORT: " 4100 ",
    DB_PATH: " data\\custom.db ",
    CLAUDE_HAIKU_MODEL: " haiku-custom ",
    CLAUDE_SONNET_MODEL: " sonnet-custom ",
    MOCK_AI: " true ",
    ANTHROPIC_API_KEY: " sk-ant-test "
  });

  assert.equal(config.port, 4100);
  assert.equal(config.dbPath, path.resolve(PROJECT_ROOT, "data\\custom.db"));
  assert.equal(config.claudeHaikuModel, "haiku-custom");
  assert.equal(config.claudeSonnetModel, "sonnet-custom");
  assert.equal(config.mockAi, true);
  assert.equal(config.anthropicApiKey, "sk-ant-test");
});

test("buildConfig preserves absolute database paths", () => {
  const absolutePath = path.join(PROJECT_ROOT, "tmp", "change.db");
  const config = buildConfig({
    DB_PATH: absolutePath
  });

  assert.equal(config.dbPath, absolutePath);
});

test("buildConfig rejects invalid ports", () => {
  assert.throws(() => buildConfig({ PORT: "abc" }), /PORT must be a positive integer\./);
  assert.throws(() => buildConfig({ PORT: "-1" }), /PORT must be a positive integer\./);
});
