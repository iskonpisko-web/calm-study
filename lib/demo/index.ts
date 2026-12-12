import type { AdaptedDoc, AdaptMode, Level, Material } from "@/types";
import { biology } from "./biology";
import { history } from "./history";
import type { DemoTopic } from "./types";

export const DEMO_TOPICS: DemoTopic[] = [biology, history];

export const demoTopic = (key?: string) => DEMO_TOPICS.find((t) => t.key === key);

export function demoMaterial(topic: DemoTopic, now = Date.now()): Material {
  return {
    id: `demo-${topic.key}`,
    title: topic.title,
    source: "demo",
    original: topic.original,
    createdAt: now,
    demoKey: topic.key,
    adaptations: {},
  };
}

export function demoAdaptation(topic: DemoTopic, mode: AdaptMode, level: Level, lang: string): AdaptedDoc | null {
  const sections =
    mode === "translate"
      ? topic.translations[lang]
      : mode === "simplify"
        ? level === "advanced"
          ? topic.original.split("\n\n").map((p, i) => ({ heading: `Original, part ${i + 1}`, paragraphs: [p], bullets: [] }))
          : topic.levels[level]
        : { explain: topic.explain, summarize: topic.summary, keypoints: topic.keypoints, notes: topic.notes }[mode];
  if (!sections) return null;
  const translated = mode === "translate";
  return {
    sections,
    keywords: translated ? [] : topic.keywords,
    definitions: translated ? [] : topic.definitions,
    engine: "demo",
    lang: translated ? lang : "en",
  };
}

export function demoTutor(topic: DemoTopic, question: string, socratic: boolean): string | null {
  const q = question.toLowerCase();
  const hit = topic.tutor
    .map((t) => ({ t, score: t.match.filter((m) => q.includes(m)).reduce((n, m) => n + m.length, 0) }))
    .sort((a, b) => b.score - a.score)[0];
  return hit?.score ? (socratic ? hit.t.socratic : hit.t.direct) : null;
}
