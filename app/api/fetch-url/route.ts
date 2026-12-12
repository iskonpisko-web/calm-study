import { z } from "zod";
import { MAX_TEXT } from "@/lib/ai/schemas";
import { allow, clientKey } from "@/lib/server/rate-limit";
import { fetchPublicPage, htmlToText } from "@/lib/server/safe-fetch";

const body = z.object({ url: z.url({ protocol: /^https?$/ }).max(2000) });

export async function POST(request: Request) {
  if (!allow(`url:${clientKey(request)}`, 10)) {
    return Response.json({ message: "Too many links at once. Wait a minute and try again." }, { status: 429 });
  }
  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ message: "Enter a full link, starting with https://" }, { status: 400 });

  try {
    const text = htmlToText(await fetchPublicPage(parsed.data.url)).slice(0, MAX_TEXT);
    if (text.length < 40) throw new Error("No readable text was found. Copy and paste the text instead.");
    return Response.json({ text });
  } catch (error) {
    const known = error instanceof Error && /^(Only|That|The|Too|No)\b/.test(error.message);
    return Response.json(
      { message: known ? (error as Error).message : "That page could not be opened. Copy and paste the text instead." },
      { status: 422 },
    );
  }
}
