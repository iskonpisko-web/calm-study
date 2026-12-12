import { z } from "zod";
import { ADAPT_MODES, LEVELS } from "@/types";

export const MAX_TEXT = 20_000;

const material = z.string().trim().min(40, "Add at least a few sentences.").max(MAX_TEXT, `Keep it under ${MAX_TEXT} characters.`);
const level = z.enum(LEVELS);

export const requestSchema = z.discriminatedUnion("task", [
  z.object({ task: z.literal("adapt"), text: material, mode: z.enum(ADAPT_MODES), level, lang: z.string().max(5), gentle: z.boolean() }),
  z.object({ task: z.literal("quiz"), text: material, level, count: z.number().int().min(1).max(10), gentle: z.boolean() }),
  z.object({ task: z.literal("cards"), text: material, level }),
  z.object({
    task: z.literal("tutor"),
    text: z.string().max(MAX_TEXT),
    level,
    socratic: z.boolean(),
    gentle: z.boolean(),
    history: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(2000) })).min(1).max(12),
  }),
]);
export type AiRequest = z.infer<typeof requestSchema>;

export const docSchema = z.object({
  sections: z.array(z.object({ heading: z.string(), paragraphs: z.array(z.string()), bullets: z.array(z.string()) })),
  keywords: z.array(z.string()),
  definitions: z.array(z.object({ term: z.string(), meaning: z.string() })),
});

export const quizSchema = z.object({
  questions: z.array(
    z.object({
      type: z.enum(["choice", "truefalse", "short"]),
      prompt: z.string(),
      options: z.array(z.string()),
      answer: z.string(),
      accept: z.array(z.string()),
      explanation: z.string(),
      hard: z.boolean(),
    }),
  ),
});

export const cardsSchema = z.object({
  cards: z.array(z.object({ front: z.string(), back: z.string(), example: z.string() })),
});

export const tutorSchema = z.object({ reply: z.string() });
