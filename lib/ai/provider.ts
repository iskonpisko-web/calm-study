import "server-only";
import type { z } from "zod";
import { anthropicProvider } from "./anthropic";
import { geminiProvider } from "./gemini";

export interface Prompt {
  system: string;
  messages: { role: "user" | "assistant"; content: string }[];
}

export interface Provider {
  name: "claude" | "gemini";
  generate<T extends z.ZodType>(prompt: Prompt, schema: T): Promise<z.infer<T>>;
}

export function getProvider(): Provider | null {
  const choice = process.env.AI_PROVIDER;
  if (choice === "demo") return null;
  const claude = process.env.ANTHROPIC_API_KEY ? anthropicProvider : null;
  const gemini = process.env.GEMINI_API_KEY ? geminiProvider : null;
  return choice === "gemini" ? gemini : choice === "anthropic" ? claude : (claude ?? gemini);
}
