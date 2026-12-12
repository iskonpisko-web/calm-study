"use client";
import Link from "next/link";
import { useState } from "react";
import { DemoButton } from "@/components/shell/demo-button";
import { PaceRibbon } from "@/components/shell/pace-ribbon";
import { Button, buttonClass, Card, PageTitle } from "@/components/ui";
import { usePlan } from "@/hooks/use-plan";
import { useStore } from "@/hooks/use-store";
import { dayKey, streak, totals } from "@/lib/progress/stats";
import { isFresh } from "@/lib/session/engine";
import { activeMaterial, update } from "@/lib/storage/store";

export default function Dashboard() {
  const state = useStore();
  const plan = usePlan();
  const [showAll, setShowAll] = useState(false);
  const material = activeMaterial(state);
  const checked = isFresh(state.checkIn);
  const gentle = plan.pace === "gentle";
  const [today] = useState(() => dayKey(Date.now()));
  const done = totals(state.log.filter((e) => dayKey(e.at) === today)).minutes;
  const goal = checked ? plan.minutes : state.goalMinutes;
  const due = state.tasks.filter((t) => !t.done).sort((a, b) => a.due.localeCompare(b.due)).slice(0, 3);
  const days = streak(state.log);
  const isDemo = state.materials.some((m) => m.source === "demo");

  const next = !material
    ? { href: "/study", label: "Add something to study", why: "Paste text, upload a file or try a sample." }
    : !checked
      ? { href: "/checkin", label: "Do the 30-second check-in", why: "So today's session fits you." }
      : done >= goal
        ? { href: "/flashcards", label: "A light review with flashcards", why: "You already met today's goal. This is optional." }
        : { href: "/study", label: `Continue studying: ${material.title}`, why: plan.nextStep };

  return (
    <>
      <PageTitle title={gentle ? "Hello. One small step is plenty." : "Welcome back. Every small step counts."} />

      {isDemo && (
        <p className="mb-4 rounded-card bg-peach-wash p-4 text-sm">
          <strong>Demo persona: Aisha, 17.</strong> Has dyslexia, feels exam stress and learns in English as a second language. Deadlines and past activity are sample data.
        </p>
      )}

      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <Card>
          <h2 className="text-lg font-semibold">Your next step</h2>
          <p className="mt-1 text-slate">{next.why}</p>
          <Link href={next.href} className={`${buttonClass("primary", "lg")} mt-4`}>{next.label}</Link>
          <div className="mt-6">
            <PaceRibbon plan={plan} label="Today's session shape" />
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold">How is today?</h2>
          {checked ? (
            <>
              <p className="mt-2 font-medium">{plan.headline}</p>
              <p className="text-slate">{plan.reasons[0]}</p>
              <Link href="/checkin" className={`${buttonClass("outline")} mt-4`}>Check in again</Link>
            </>
          ) : (
            <>
              <p className="mt-2 text-slate">Three quick questions. No score, no judgement.</p>
              <Link href="/checkin" className={`${buttonClass("soft")} mt-4`}>Start check-in</Link>
            </>
          )}
          <h3 className="mt-6 font-semibold">Today&apos;s goal</h3>
          <p>{done} of {goal} minutes</p>
          <progress className="h-3 w-full accent-deep" value={Math.min(done, goal)} max={goal} aria-label="Today's goal progress" />
        </Card>
      </div>

      {gentle && !showAll ? (
        <Card className="mt-4">
          <p>The rest of your dashboard is folded away today, so there is less to look at.</p>
          <Button variant="ghost" className="mt-2" onClick={() => setShowAll(true)}>Show everything</Button>
        </Card>
      ) : (
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <Card>
            <h2 className="text-lg font-semibold">Materials</h2>
            {state.materials.length ? (
              <ul className="mt-2">
                {state.materials.slice(0, 4).map((m) => (
                  <li key={m.id}>
                    <Link href="/study" onClick={() => update(() => ({ activeId: m.id }))} className="block min-h-11 py-2 text-deep underline">
                      {m.title}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-2 space-y-3">
                <p className="text-slate">Nothing here yet.</p>
                <DemoButton label="Load demo student" variant="outline" />
              </div>
            )}
          </Card>
          <Card>
            <h2 className="text-lg font-semibold">Coming up</h2>
            {due.length ? (
              <ul className="mt-2 space-y-3">
                {due.map((t) => (
                  <li key={t.id}>
                    <p className="font-medium">{t.topic}</p>
                    <p className="text-sm text-slate">
                      {t.subject} · {new Date(`${t.due}T00:00`).toLocaleDateString("en", { day: "numeric", month: "short" })}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-slate">No deadlines.</p>
            )}
            <Link href="/planner" className={`${buttonClass("ghost")} mt-3`}>Open planner</Link>
          </Card>
          <Card>
            <h2 className="text-lg font-semibold">Streak</h2>
            <p className="mt-2 text-3xl font-semibold">{days} {days === 1 ? "day" : "days"}</p>
            <p className="text-slate">{days ? "Rest days are fine. One day off keeps the streak." : "Start whenever you are ready."}</p>
            <Link href="/progress" className={`${buttonClass("ghost")} mt-3`}>See progress</Link>
          </Card>
        </div>
      )}
    </>
  );
}
