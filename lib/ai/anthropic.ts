import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import type { Provider } from "./provider";

export const anthropicProvider: Provider = {
  name: "claude",
  async generate({ system, messages }, schema) {
    const client = new Anthropic({ timeout: 60_000, maxRetries: 1 });
    const response = await client.beta.messages.create({
      model: process.env.ANTHROPIC_MODEL || "claude-opus-5-5",
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system,
      messages,
      output_config: { effort: "low", format: zodOutputFormat(schema) },
    });
    if (response.stop_reason === "refusal") throw new Error("refusal");
    if (response.stop_reason === "max_tokens") throw new Error("truncated");
    const text = response.content.map((b) => (b.type === "text" ? b.text : "")).join("");
    return schema.parse(JSON.parse(text));
  },
};
