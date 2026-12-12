import type { SessionPlan, TimerState } from "@/types";

export const timerFor = (phase: TimerState["phase"], minutes: number): TimerState => ({
  phase,
  seconds: minutes * 60,
  left: minutes * 60,
  endsAt: null,
});

export const phaseMinutes = (plan: Pick<SessionPlan, "minutes" | "breakMinutes">) => ({
  focus: plan.minutes,
  short: plan.breakMinutes,
  long: 15,
});

// Time comes from the clock, not from counted ticks, so background tabs stay accurate.
export const remaining = (timer: TimerState, now: number) =>
  timer.endsAt ? Math.max(0, Math.ceil((timer.endsAt - now) / 1000)) : timer.left;
