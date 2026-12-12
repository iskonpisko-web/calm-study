import {
  LEVELS,
  type AppState,
  type CheckIn,
  type Level,
  type LogEntry,
  type SessionPlan,
} from "@/types";

export interface EngineInput {
  checkIn: Pick<CheckIn, "mood" | "energy" | "stress"> | null;
  preferredLevel: Level;
  quizAccuracy: number | null;
}

const step = (level: Level, by: number): Level =>
  LEVELS[Math.min(LEVELS.length - 1, Math.max(0, LEVELS.indexOf(level) + by))];

export function buildPlan({ checkIn, preferredLevel, quizAccuracy }: EngineInput): SessionPlan {
  if (!checkIn) {
    return {
      pace: "steady",
      minutes: 25,
      breakMinutes: 5,
      level: preferredLevel,
      questions: 6,
      format: "sections",
      headline: "Your usual pace",
      nextStep: "Do the 30-second check-in to fit today's session to you.",
      reasons: ["No check-in yet today, so these are your usual settings."],
    };
  }

  const { mood, energy, stress } = checkIn;
  const lowEnergy = energy === "low" || energy === "very-low";
  const highStress = stress === "very";
  const overwhelmed = mood === "overwhelmed";

  if (lowEnergy || highStress || overwhelmed) {
    const reasons: string[] = [];
    if (lowEnergy) reasons.push("you reported low energy");
    if (highStress) reasons.push("you reported high stress");
    if (overwhelmed) reasons.push("you said you feel overwhelmed");
    const heavy = reasons.length > 1 || energy === "very-low";
    return {
      pace: "gentle",
      minutes: 10,
      breakMinutes: 5,
      level: heavy ? "very-simple" : step(preferredLevel, -1),
      questions: heavy ? 3 : 4,
      format: "one-idea",
      headline: "Let's take it slowly today.",
      nextStep: "Review one concept.",
      reasons: [`Your session was adjusted because ${joinReasons(reasons)}.`],
    };
  }

  if (energy === "high" && (stress === "none" || stress === "little")) {
    const strong = quizAccuracy !== null && quizAccuracy >= 0.8;
    return {
      pace: "stretch",
      minutes: 25,
      breakMinutes: 5,
      level: strong ? step(preferredLevel, 1) : preferredLevel,
      questions: 8,
      format: "deep",
      headline: "Good day to go deeper.",
      nextStep: "Read the whole topic, then try the harder questions.",
      reasons: [
        "Your session was adjusted because you reported high energy and little stress.",
        ...(strong ? ["Your recent quiz results are strong, so explanations step up one level."] : []),
      ],
    };
  }

  const struggling = quizAccuracy !== null && quizAccuracy < 0.5;
  return {
    pace: "steady",
    minutes: 20,
    breakMinutes: 5,
    level: struggling ? step(preferredLevel, -1) : preferredLevel,
    questions: 5,
    format: "sections",
    headline: "A steady session.",
    nextStep: "Read one section, then take a short quiz.",
    reasons: [
      `Your session was adjusted because you reported ${energy} energy.`,
      ...(struggling ? ["Recent quizzes were tricky, so explanations are one level simpler."] : []),
    ],
  };
}

function joinReasons(reasons: string[]): string {
  return reasons.length < 2 ? reasons[0] : `${reasons.slice(0, -1).join(", ")} and ${reasons.at(-1)}`;
}

export function quizAccuracy(log: LogEntry[]): number | null {
  const recent = log.filter((e) => e.kind === "quiz" && e.total).slice(-3);
  const total = recent.reduce((sum, e) => sum + (e.total ?? 0), 0);
  return total ? recent.reduce((sum, e) => sum + (e.score ?? 0), 0) / total : null;
}

// A check-in describes "right now", so yesterday's answers must not shape today.
export function isFresh(checkIn: CheckIn | null, now = Date.now()): boolean {
  return !!checkIn && new Date(checkIn.at).toDateString() === new Date(now).toDateString();
}

export function currentPlan(state: AppState, now = Date.now()): SessionPlan {
  const fresh = isFresh(state.checkIn, now);
  const plan = buildPlan({
    checkIn: fresh ? state.checkIn : null,
    preferredLevel: state.settings.level,
    quizAccuracy: quizAccuracy(state.log),
  });
  return fresh ? { ...plan, ...state.override } : plan;
}
