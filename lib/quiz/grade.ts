import type { Question } from "@/types";

const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, " ").replace(/\s+/g, " ").trim();

export function isCorrect(question: Question, given: string): boolean {
  const value = norm(given);
  if (!value) return false;
  if (question.type !== "short") return value === norm(question.answer);
  return [question.answer, ...(question.accept ?? [])].some((a) => ` ${value} `.includes(` ${norm(a)} `));
}

// Easy days use recognition only: typing from memory is the hardest format.
export function pickQuestions(all: Question[], count: number, gentle: boolean, hardFirst: boolean): Question[] {
  const pool = gentle ? all.filter((q) => q.type !== "short" && !q.hard) : all;
  const ordered = hardFirst ? [...pool].sort((a, b) => Number(!!b.hard) - Number(!!a.hard)) : pool;
  return (ordered.length ? ordered : all).slice(0, count);
}
