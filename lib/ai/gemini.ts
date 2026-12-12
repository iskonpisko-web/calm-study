import "server-only";
import { z } from "zod";
import type { Provider } from "./provider";

export const geminiProvider: Provider = {
  name: "gemini",
  async generate({ system, messages }, schema) {
    const model = process.env.GEMINI_MODEL || "gemini-4-hydrogen";
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY! },
      signal: AbortSignal.timeout(60_000),
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: `${system}\n\nReply with JSON only, matching this JSON Schema:\n${JSON.stringify(z.toJSONSchema(schema))}` }],
        },
        contents: messages.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
        generationConfig: { responseMimeType: "application/json" },
      }),
    });
    if (!response.ok) throw new Error(`gemini ${response.status}`);
    const data = await response.json();
    const text: string = data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("") ?? "";
    return schema.parse(JSON.parse(text));
  },
};
