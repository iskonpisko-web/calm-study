import type { Card, Level, Question, Section } from "@/types";

export interface DemoTopic {
  key: "biology" | "history";
  title: string;
  subject: string;
  original: string;
  levels: Record<Exclude<Level, "advanced">, Section[]>;
  explain: Section[];
  summary: Section[];
  keypoints: Section[];
  notes: Section[];
  translations: Record<string, Section[]>;
  keywords: string[];
  definitions: { term: string; meaning: string }[];
  quiz: Question[];
  cards: Omit<Card, "status">[];
  tutor: { match: string[]; direct: string; socratic: string }[];
}
