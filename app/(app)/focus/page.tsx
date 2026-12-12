"use client";
import { useState, type FormEvent } from "react";
import { clock, useNow } from "@/components/shell/timer-watch";
import { Button, Card, Field, fieldClass, PageTitle, Segmented } from "@/components/ui";
import { usePlan } from "@/hooks/use-plan";
import { useStore } from "@/hooks/use-store";
import { phaseMinutes, remaining, timerFor } from "@/lib/session/timer";
import { update } from "@/lib/storage/store";
import type { TimerState } from "@/types";

const PHASE = { focus: "Focus", short: "Short break", long: "Long break", custom: "Custom" };
const RADIUS = 90;
const CIRCLE = 2 * Math.PI * RADIUS;

const permissionNow = () => ("Notification" in window ? Notification.permission : "denied");

export default function FocusPage() {
  const plan = usePlan();
  const saved = useStore().timer;
  const timer = saved ?? timerFor("focus", plan.minutes);
  const running = !!timer.endsAt;
  const now = useNow(running);
  const left = Math.min(timer.seconds, remaining(timer, now));
  const [custom, setCustom] = useState("15");
  const [permission, setPermission] = useState(permissionNow);
  const set = (next: TimerState) => update(() => ({ timer: next }));
  const minutes = { ...phaseMinutes(plan), custom: Number(custom) || 15 };

  function start() {
    const from = timer.left > 0 ? timer : { ...timer, left: timer.seconds };
    set({ ...from, endsAt: Date.now() + from.left * 1000 });
  }

  function applyCustom(e: FormEvent) {
    e.preventDefault();
    const n = Math.min(120, Math.max(1, Math.round(Number(custom) || 15)));
    setCustom(String(n));
    set(timerFor("custom", n));
  }

  return (
    <>
      <PageTitle title="Focus timer">
        Today&apos;s plan: {plan.minutes} minutes of study, then a {plan.breakMinutes}-minute break.
      </PageTitle>
      <Card className="flex flex-col items-center gap-5">
        <Segmented
          legend="Timer type"
          hideLegend
          name="phase"
          value={timer.phase}
          options={(["focus", "short", "long"] as const).map((p) => ({ value: p, label: `${PHASE[p]} · ${minutes[p]}m` }))}
          onChange={(p) => set(timerFor(p, minutes[p]))}
        />
        <div className="relative size-64">
          <svg viewBox="0 0 200 200" className="size-full -rotate-90" aria-hidden>
            <circle cx="100" cy="100" r={RADIUS} fill="none" strokeWidth="12" className="stroke-wash" />
            <circle
              cx="100" cy="100" r={RADIUS} fill="none" strokeWidth="12" strokeLinecap="round"
              className={timer.phase === "short" || timer.phase === "long" ? "stroke-peach" : "stroke-iris"}
              strokeDasharray={CIRCLE} strokeDashoffset={CIRCLE * (1 - left / timer.seconds)}
            />
          </svg>
          <div className="absolute inset-0 grid place-content-center text-center">
            <p role="timer" aria-label={`${PHASE[timer.phase]}: ${Math.ceil(left / 60)} minutes left`} className="text-5xl font-semibold tabular-nums">
              {clock(left)}
            </p>
            <p className="text-slate">{PHASE[timer.phase]}</p>
          </div>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          {running ? (
            <Button size="lg" onClick={() => set({ ...timer, left: remaining(timer, Date.now()), endsAt: null })}>Pause</Button>
          ) : (
            <Button size="lg" onClick={start}>{left < timer.seconds && left > 0 ? "Resume" : "Start"}</Button>
          )}
          <Button size="lg" variant="outline" onClick={() => set({ ...timer, left: timer.seconds, endsAt: null })}>Reset</Button>
        </div>
      </Card>

      <Card className="mt-4">
        <form onSubmit={applyCustom} className="flex flex-wrap items-end gap-3">
          <Field label="Custom minutes (1 to 120)">
            <input type="number" min={1} max={120} className={`${fieldClass} w-32`} value={custom} onChange={(e) => setCustom(e.target.value)} />
          </Field>
          <Button type="submit" variant="outline">Set</Button>
        </form>
        {permission === "default" && (
          <Button variant="ghost" className="mt-3" onClick={() => Notification.requestPermission().then(setPermission)}>
            Notify me when the timer ends
          </Button>
        )}
      </Card>
    </>
  );
}
