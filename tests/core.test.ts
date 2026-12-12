import { describe, expect, it } from "vitest";
import { adaptLocally, quizLocally, sentences } from "@/lib/adaptation/local";
import { demoAdaptation, DEMO_TOPICS, demoTutor } from "@/lib/demo";
import { generatePlan } from "@/lib/planner/generate";
import { streak } from "@/lib/progress/stats";
import { isCorrect, pickQuestions } from "@/lib/quiz/grade";
import { allow } from "@/lib/server/rate-limit";
import { htmlToText, isPublicAddress } from "@/lib/server/safe-fetch";
import { buildPlan, currentPlan, quizAccuracy } from "@/lib/session/engine";
import { remaining, timerFor } from "@/lib/session/timer";
import { layout } from "@/lib/speech/text";
import { INITIAL_STATE, parseState } from "@/lib/storage/store";
import { LEVELS, type LogEntry } from "@/types";

const base = { preferredLevel: "standard" as const, quizAccuracy: null };
const NOW = new Date("2026-12-12T12:00:00").getTime();
const DAY = 86_400_000;

describe("adaptive engine", () => {
  it("makes the demo check-in gentle", () => {
    const plan = buildPlan({ ...base, checkIn: { mood: "overwhelmed", energy: "low", stress: "very" } });
    expect(plan).toMatchObject({ pace: "gentle", minutes: 10, level: "very-simple", questions: 3, format: "one-idea" });
    expect(plan.reasons[0]).toContain("low energy");
  });

  it.each([
    [{ mood: "good", energy: "very-low", stress: "none" }, "gentle"],
    [{ mood: "good", energy: "high", stress: "very" }, "gentle"],
    [{ mood: "good", energy: "medium", stress: "little" }, "steady"],
    [{ mood: "stressed", energy: "high", stress: "moderate" }, "steady"],
    [{ mood: "great", energy: "high", stress: "none" }, "stretch"],
  ] as const)("%o -> %s", (checkIn, pace) => {
    expect(buildPlan({ ...base, checkIn }).pace).toBe(pace);
  });

  it("uses quiz history", () => {
    const steady = { mood: "okay", energy: "medium", stress: "little" } as const;
    expect(buildPlan({ ...base, quizAccuracy: 0.2, checkIn: steady }).level).toBe("simple");
    const log: LogEntry[] = [{ at: NOW, kind: "quiz", minutes: 3, topic: "x", score: 1, total: 4 }];
    expect(quizAccuracy(log)).toBe(0.25);
  });

  it("applies overrides today and forgets yesterday's check-in", () => {
    const state = {
      ...INITIAL_STATE,
      checkIn: { mood: "overwhelmed" as const, energy: "low" as const, stress: "very" as const, at: NOW },
      override: { minutes: 25 },
    };
    expect(currentPlan(state, NOW)).toMatchObject({ pace: "gentle", minutes: 25 });
    expect(currentPlan(state, NOW + DAY)).toMatchObject({ pace: "steady", minutes: 25, level: "standard" });
  });
});

describe("quiz", () => {
  const quiz = DEMO_TOPICS[0].quiz;

  it("gentle days skip typed and hard questions", () => {
    const picked = pickQuestions(quiz, 3, true, false);
    expect(picked).toHaveLength(3);
    expect(picked.every((q) => q.type !== "short" && !q.hard)).toBe(true);
  });

  it("grades short answers by accepted phrases", () => {
    const short = quiz.find((q) => q.id === "b6")!;
    expect(isCorrect(short, "the Calvin cycle!")).toBe(true);
    expect(isCorrect(short, "Krebs")).toBe(false);
    expect(isCorrect(short, "  ")).toBe(false);
  });

  it("demo answers are always among the options", () => {
    for (const q of DEMO_TOPICS.flatMap((t) => t.quiz)) {
      if (q.type !== "short") expect(q.options).toContain(q.answer);
    }
  });

  it("builds an on-device quiz whose answer is an option", () => {
    const made = quizLocally(DEMO_TOPICS[1].original, 5);
    expect(made.length).toBeGreaterThan(2);
    for (const q of made) {
      expect(q.options).toContain(q.answer);
      expect(new Set(q.options).size).toBe(q.options.length);
    }
  });
});

describe("adaptation", () => {
  it("has demo content for every level and keeps translations labelled", () => {
    for (const t of DEMO_TOPICS) {
      for (const level of LEVELS) expect(demoAdaptation(t, "simplify", level, "en")?.sections.length).toBeGreaterThan(0);
      expect(demoAdaptation(t, "translate", "simple", "ru")).toMatchObject({ engine: "demo", lang: "ru" });
      expect(demoAdaptation(t, "translate", "simple", "kk")).toBeNull();
    }
  });

  it("answers demo tutor questions", () => {
    expect(demoTutor(DEMO_TOPICS[0], "Why are leaves green?", false)).toContain("Chlorophyll");
    expect(demoTutor(DEMO_TOPICS[0], "zzz", false)).toBeNull();
  });

  it("on-device key points at advanced level quote the source exactly", () => {
    const text = DEMO_TOPICS[0].original;
    const source = sentences(text);
    const doc = adaptLocally(text, "keypoints", "advanced");
    for (const bullet of doc.sections[0].bullets) expect(source).toContain(bullet);
    expect(doc.engine).toBe("on-device");
  });

  it("numbers spoken sentences in screen order", () => {
    const { sections, spoken } = layout({ sections: [{ heading: "A", paragraphs: ["B one. C two."], bullets: ["D"] }] });
    expect(spoken).toEqual(["A", "B one.", "C two.", "D"]);
    expect(sections[0][2].items[0][0].index).toBe(3);
  });

  it("keeps decimal numbers inside one sentence", () => {
    expect(sentences("The value is 3.14 today. Next.")).toEqual(["The value is 3.14 today.", "Next."]);
  });
});

describe("planner, streak, timer, storage", () => {
  it("never exceeds the daily limit and ends before the exam", () => {
    const { tasks } = generatePlan({ subject: "Bio", topics: ["a", "b", "c"], examDate: "2026-12-22", dailyMinutes: 25 }, NOW);
    expect(tasks).toHaveLength(9);
    expect(tasks.every((t) => t.due >= "2026-12-12" && t.due < "2026-12-22")).toBe(true);
    for (const day of new Set(tasks.map((t) => t.due))) {
      expect(tasks.filter((t) => t.due === day).length).toBeLessThanOrEqual(1);
    }
  });

  it("warns instead of cramming", () => {
    const tight = generatePlan({ subject: "Bio", topics: ["a", "b", "c", "d"], examDate: "2026-12-13", dailyMinutes: 30 }, NOW);
    expect(tight.tasks).toHaveLength(1);
    expect(tight.warning).toContain("1 of 4");
    expect(generatePlan({ subject: "", topics: ["a"], examDate: "2026-12-01", dailyMinutes: 30 }, NOW).tasks).toEqual([]);
  });

  it("forgives one missed day but not two", () => {
    const at = (d: number): LogEntry => ({ at: NOW - d * DAY, kind: "focus", minutes: 10, topic: "" });
    expect(streak([at(1), at(3)], NOW)).toBe(2);
    expect(streak([at(0), at(3)], NOW)).toBe(1);
    expect(streak([], NOW)).toBe(0);
  });

  it("derives remaining time from the clock", () => {
    const timer = { ...timerFor("focus", 10), endsAt: NOW + 90_000 };
    expect(remaining(timer, NOW)).toBe(90);
    expect(remaining(timer, NOW + DAY)).toBe(0);
  });

  it("survives broken saved data", () => {
    expect(parseState("{nonsense")).toBe(INITIAL_STATE);
    expect(parseState('{"materials":5}').materials).toEqual([]);
  });
});

describe("server guards", () => {
  it.each(["127.0.0.1", "10.0.0.5", "192.168.1.1", "169.254.169.254", "172.20.0.1", "::1", "::ffff:127.0.0.1", "fd00::1", "fe80::1"])("blocks %s", (ip) => {
    expect(isPublicAddress(ip)).toBe(false);
  });
  it("allows public addresses", () => {
    expect(isPublicAddress("93.184.216.34")).toBe(true);
    expect(isPublicAddress("2606:4700::1111")).toBe(true);
  });
  it("strips scripts from fetched pages", () => {
    expect(htmlToText("<main><script>x()</script><h1>Title</h1><p>A &amp; B</p></main>")).toBe("Title\n\nA & B");
  });
  it("rate limits", () => {
    expect([1, 2, 3].map(() => allow("k", 2, 1000, NOW))).toEqual([true, true, false]);
  });
});
