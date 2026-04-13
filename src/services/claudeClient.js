import Anthropic from "@anthropic-ai/sdk";
import {
  getAnthropicApiKey,
  getClaudeHaikuModel,
  getClaudeSonnetModel
} from "../config/env.js";

const MODELS = {
  get HAIKU() {
    return getClaudeHaikuModel();
  },
  get SONNET() {
    return getClaudeSonnetModel();
  }
};

class ClaudeError extends Error {
  constructor(message, status = 500) {
    super(message);
    this.name = "ClaudeError";
    this.status = status;
  }
}

function extractToolUseInput(response) {
  const toolUse = response.content.find((item) => item.type === "tool_use");

  if (!toolUse) {
    throw new ClaudeError("Claude response did not include a tool_use block.", 502);
  }

  return toolUse.input;
}

async function callClaude({ model, system, messages, tools, tool_choice, max_tokens }) {
  const anthropicApiKey = getAnthropicApiKey();

  if (!anthropicApiKey) {
    throw new ClaudeError("ANTHROPIC_API_KEY is not configured.", 500);
  }

  try {
    const client = new Anthropic({
      apiKey: anthropicApiKey
    });

    const response = await client.messages.create({
      model,
      system,
      messages,
      tools,
      tool_choice,
      max_tokens
    });

    return extractToolUseInput(response);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Claude call failed.";
    const status = typeof error === "object" && error && "status" in error ? Number(error.status) : 500;
    throw new ClaudeError(message, status);
  }
}

export { ClaudeError, MODELS, callClaude, extractToolUseInput };
