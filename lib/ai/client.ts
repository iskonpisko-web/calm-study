"use client";
import type { AiRequest } from "./schemas";
import type { Engine } from "@/types";

export async function askAi<T>(body: AiRequest): Promise<{ engine: Engine; data: T }> {
  const response = await fetch("/api/ai", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(
      response.status === 429
        ? "The AI needs a short rest. Try again in a minute."
        : (json.message ?? "The AI did not answer this time."),
    );
  }
  return json;
}
