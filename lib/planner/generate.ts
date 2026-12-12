import type { Task } from "@/types";
import { dayKey } from "@/lib/progress/stats";

export interface PlanRequest {
  subject: string;
  topics: string[];
  examDate: string;
  dailyMinutes: number;
}

export interface GeneratedPlan {
  tasks: Task[];
  warning: string | null;
}

const BLOCK = 25;
const MAX_DAILY = 120;

export function generatePlan(req: PlanRequest, now = Date.now()): GeneratedPlan {
  const topics = req.topics.map((t) => t.trim()).filter(Boolean);
  const exam = new Date(`${req.examDate}T00:00:00`);
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  const daysUntil = Math.round((exam.getTime() - today.getTime()) / 86_400_000);

  if (!topics.length) return { tasks: [], warning: "Add at least one topic." };
  if (!Number.isFinite(daysUntil) || daysUntil < 1) {
    return { tasks: [], warning: "Choose an exam date after today." };
  }

  const daily = Math.min(Math.max(req.dailyMinutes, 10), MAX_DAILY);
  const block = Math.min(BLOCK, daily);
  const perDay = Math.floor(daily / block);

  const days: string[] = [];
  for (let i = 0; i < Math.min(daysUntil, 60); i++) {
    // Every seventh day stays empty so the plan never asks for an unbroken run.
    if (daysUntil > 7 && i % 7 === 6) continue;
    const d = new Date(today);
    d.setDate(d.getDate() + i);
    days.push(dayKey(d.getTime()));
  }

  const slots = days.length * perDay;
  const wanted = topics.length * 3;
  const count = Math.min(slots, wanted);
  const stages = ["Learn", "Practise", "Review"];
  const tasks: Task[] = Array.from({ length: count }, (_, i) => {
    const stage = Math.min(2, Math.floor(i / topics.length));
    const topic = topics[i % topics.length];
    const dayIndex = count === 1 ? 0 : Math.floor((i * days.length) / count);
    return {
      id: `plan-${now}-${i}`,
      subject: req.subject.trim() || "Study",
      topic: `${stages[stage]}: ${topic}`,
      due: days[dayIndex],
      minutes: block,
      priority: stage === 0 ? "high" : "medium",
      done: false,
    };
  });

  const warning =
    slots < topics.length
      ? `There is room for ${slots} of ${topics.length} topics. Start with the most important ones, or add a few minutes a day.`
      : slots < wanted
        ? "Time is tight, so some topics get fewer review sessions. That is okay."
        : req.dailyMinutes > MAX_DAILY
          ? `Capped at ${MAX_DAILY} minutes a day to keep this realistic.`
          : null;

  return { tasks, warning };
}
