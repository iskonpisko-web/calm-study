"use client";
import { z } from "zod";
import { adaptLocally, cardsLocally, quizLocally, tutorLocally } from "@/lib/adaptation/local";
import { demoAdaptation, demoTopic, demoTutor } from "@/lib/demo";
import type { AdaptedDoc, AdaptMode, Card, Engine, Level, Material, Question } from "@/types";
import { askAi } from "./client";
import { MAX_TEXT, type cardsSchema, type docSchema, type quizSchema, type tutorSchema } from "./schemas";

export type Provider = "claude" | "gemini" | null;

export interface Result<T> {
  value: T;
  engine: Engine;
  notice: string | null;
}

// Demo topics use their hand-written samples first so the demo is instant and repeatable;
// live AI is used for everything else, and on-device rules are the safety net.
async function withFallback<T>(
  provider: Provider,
  live: () => Promise<{ value: T; engine: Engine }>,
  local: () => T,
): Promise<Result<T>> {
  if (!provider) return { value: local(), engine: "on-device", notice: null };
  try {
    return { ...(await live()), notice: null };
  } catch (error) {
    const reason = error instanceof Error ? error.message : "The AI did not answer.";
    return { value: local(), engine: "on-device", notice: `${reason} Showing a basic on-device version instead.` };
  }
}

const clip = (text: string) => text.slice(0, MAX_TEXT);

export async function adapt(
  material: Material,
  opts: { mode: AdaptMode; level: Level; lang: string; gentle: boolean; provider: Provider; fresh: boolean },
): Promise<Result<AdaptedDoc>> {
  const { mode, level, lang, gentle, provider, fresh } = opts;
  const topic = demoTopic(material.demoKey);
  const sample = topic && demoAdaptation(topic, mode, level, lang);
  if (sample && !(fresh && provider)) return { value: sample, engine: "demo", notice: null };

  if (mode === "translate") {
    if (!provider) throw new Error("Translating your own material needs a live AI key. Demo topics include Spanish and Russian.");
    const res = await askAi<z.infer<typeof docSchema>>({ task: "adapt", text: clip(material.original), mode, level, lang, gentle });
    return { value: { ...res.data, engine: res.engine, lang }, engine: res.engine, notice: null };
  }

  return withFallback(
    provider,
    async () => {
      const res = await askAi<z.infer<typeof docSchema>>({ task: "adapt", text: clip(material.original), mode, level, lang: "en", gentle });
      return { value: { ...res.data, engine: res.engine, lang: "en" }, engine: res.engine };
    },
    () => adaptLocally(material.original, mode, level),
  );
}

export async function makeQuiz(
  material: Material,
  opts: { level: Level; count: number; gentle: boolean; provider: Provider; fresh: boolean },
): Promise<Result<Question[]>> {
  const { level, count, gentle, provider, fresh } = opts;
  const topic = demoTopic(material.demoKey);
  if (topic && !(fresh && provider)) return { value: topic.quiz, engine: "demo", notice: null };
  return withFallback(
    provider,
    async () => {
      const res = await askAi<z.infer<typeof quizSchema>>({ task: "quiz", text: clip(material.original), level, count: Math.min(10, count + 2), gentle });
      const questions: Question[] = res.data.questions
        .filter((q) => q.type === "short" || q.options.includes(q.answer))
        .map((q, i) => ({ ...q, id: `ai-${i}` }));
      if (!questions.length) throw new Error("The AI quiz was not usable.");
      return { value: questions, engine: res.engine };
    },
    () => quizLocally(material.original, 10),
  );
}

export async function makeCards(material: Material, level: Level, provider: Provider): Promise<Result<Card[]>> {
  const topic = demoTopic(material.demoKey);
  if (topic) return { value: topic.cards.map((c) => ({ ...c, status: "new" })), engine: "demo", notice: null };
  return withFallback(
    provider,
    async () => {
      const res = await askAi<z.infer<typeof cardsSchema>>({ task: "cards", text: clip(material.original), level });
      const cards: Card[] = res.data.cards.map((c, i) => ({
        ...c,
        id: `ai-${Date.now()}-${i}`,
        status: "new",
      }));
      return { value: cards, engine: res.engine };
    },
    () => cardsLocally(material.original),
  );
}

export async function tutorReply(
  material: Material | null,
  history: { role: "user" | "assistant"; content: string }[],
  opts: { level: Level; socratic: boolean; gentle: boolean; provider: Provider },
): Promise<Result<string>> {
  const { level, socratic, gentle, provider } = opts;
  const question = history.at(-1)!.content;
  const local = () => {
    const topic = demoTopic(material?.demoKey);
    const sample = topic && demoTutor(topic, question, socratic);
    if (sample) return sample;
    return tutorLocally(question, material?.original ?? "", socratic);
  };
  if (!provider) {
    const value = local();
    return { value, engine: material?.demoKey ? "demo" : "on-device", notice: null };
  }
  return withFallback(
    provider,
    async () => {
      const res = await askAi<z.infer<typeof tutorSchema>>({ task: "tutor", text: clip(material?.original ?? ""), level, socratic, gentle, history: history.slice(-9) });
      return { value: res.data.reply, engine: res.engine };
    },
    local,
  );
}
