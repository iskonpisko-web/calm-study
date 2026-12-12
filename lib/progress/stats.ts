import type { LogEntry } from "@/types";

export const dayKey = (at: number) => {
  const d = new Date(at);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const shift = (now: number, days: number) => {
  const d = new Date(now);
  d.setDate(d.getDate() - days);
  return d.getTime();
};

// Forgiving on purpose: one rest day between study days does not break the streak.
export function streak(log: LogEntry[], now = Date.now()): number {
  const days = new Set(log.map((e) => dayKey(e.at)));
  let count = 0;
  let gap = 0;
  for (let i = 0; i < 366 && gap < 2; i++) {
    if (days.has(dayKey(shift(now, i)))) {
      count++;
      gap = 0;
    } else if (i > 0 || count > 0) {
      gap++;
    }
  }
  return count;
}

export function week(log: LogEntry[], now = Date.now()) {
  return Array.from({ length: 7 }, (_, i) => {
    const at = shift(now, 6 - i);
    const key = dayKey(at);
    return {
      key,
      label: new Date(at).toLocaleDateString("en", { weekday: "short" }),
      minutes: log.filter((e) => dayKey(e.at) === key).reduce((s, e) => s + e.minutes, 0),
    };
  });
}

export function totals(log: LogEntry[]) {
  const quizzes = log.filter((e) => e.kind === "quiz" && e.total);
  const asked = quizzes.reduce((s, e) => s + (e.total ?? 0), 0);
  return {
    sessions: log.filter((e) => e.kind === "focus").length,
    minutes: log.reduce((s, e) => s + e.minutes, 0),
    quizzes: quizzes.length,
    average: asked ? Math.round((quizzes.reduce((s, e) => s + (e.score ?? 0), 0) / asked) * 100) : null,
    topics: [...new Set(log.map((e) => e.topic).filter(Boolean))],
  };
}
