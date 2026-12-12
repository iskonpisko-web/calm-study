import { getProvider } from "@/lib/ai/provider";
import { buildPrompt } from "@/lib/ai/prompts";
import { cardsSchema, docSchema, quizSchema, requestSchema, tutorSchema } from "@/lib/ai/schemas";
import { allow, clientKey } from "@/lib/server/rate-limit";

const SCHEMAS = { adapt: docSchema, quiz: quizSchema, cards: cardsSchema, tutor: tutorSchema };

export const maxDuration = 90;

export async function GET() {
  return Response.json({ provider: getProvider()?.name ?? null }, { headers: { "cache-control": "no-store" } });
}

export async function POST(request: Request) {
  const provider = getProvider();
  if (!provider) return Response.json({ error: "no_provider" }, { status: 503 });
  if (!allow(`ai:${clientKey(request)}`, 15)) return Response.json({ error: "rate_limited" }, { status: 429 });

  const parsed = requestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "invalid", message: parsed.error.issues[0]?.message }, { status: 400 });

  try {
    const data = await provider.generate(buildPrompt(parsed.data), SCHEMAS[parsed.data.task]);
    return Response.json({ engine: provider.name, data });
  } catch (error) {
    console.error("ai_failed", provider.name, error instanceof Error ? error.name : "unknown");
    return Response.json({ error: "provider_failed" }, { status: 502 });
  }
}
