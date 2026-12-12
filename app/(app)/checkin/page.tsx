"use client";
import Link from "next/link";
import { useState, type FormEvent, type ReactNode } from "react";
import * as m from "motion/react-m";
import { PaceRibbon } from "@/components/shell/pace-ribbon";
import { Button, buttonClass, Card, PageTitle, Segmented } from "@/components/ui";
import { usePlan } from "@/hooks/use-plan";
import { useStore } from "@/hooks/use-store";
import { buildPlan, isFresh, quizAccuracy } from "@/lib/session/engine";
import { update } from "@/lib/storage/store";
import { ENERGIES, LEVEL_LABEL, LEVELS, MOODS, STRESSES, type Energy, type Level, type Mood, type SessionPlan, type Stress } from "@/types";

const face = (emoji: string, text: string) => (
  <>
    <span aria-hidden className="text-xl">{emoji}</span> {text}
  </>
);
const MOOD = { great: face("😄", "Great"), good: face("🙂", "Good"), okay: face("😐", "Okay"), overwhelmed: face("😵‍💫", "Overwhelmed"), stressed: face("😟", "Stressed") };
const ENERGY = { "very-low": face("▁", "Very low"), low: face("▃", "Low"), medium: face("▅", "Medium"), high: face("▇", "High") };
const STRESS = { none: "Not stressed", little: "A little stressed", moderate: "Moderately stressed", very: "Very stressed" };

const FORMAT = { "one-idea": "One idea at a time", sections: "Section by section", deep: "Full text, harder questions" };

const options = <T extends string>(values: readonly T[], labels: Record<T, ReactNode>) =>
  values.map((value) => ({ value, label: labels[value] }));

const numbers = (base: number[], current: number) =>
  [...new Set([...base, current])].sort((a, b) => a - b).map((n) => ({ value: String(n), label: n }));

export default function CheckInPage() {
  const state = useStore();
  const plan = usePlan();
  const fresh = isFresh(state.checkIn);
  const [editing, setEditing] = useState(!fresh);
  const [mood, setMood] = useState<Mood | "">("");
  const [energy, setEnergy] = useState<Energy | "">("");
  const [stress, setStress] = useState<Stress | "">("");
  const [error, setError] = useState("");

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!mood || !energy || !stress) return setError("Choose one answer for each of the three questions.");
    update(() => ({ checkIn: { mood, energy, stress, at: Date.now() }, override: {}, timer: null }));
    setError("");
    setEditing(false);
    window.scrollTo({ top: 0 });
  }

  if (editing || !fresh) {
    return (
      <>
        <PageTitle title="30-second check-in">
          This is not a medical or mental health assessment. It only sets the size of your study session, and it stays on this device.
        </PageTitle>
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Card><Segmented legend="How are you feeling?" name="mood" value={mood as Mood} options={options(MOODS, MOOD)} onChange={setMood} /></Card>
          <Card><Segmented legend="How much energy do you have?" name="energy" value={energy as Energy} options={options(ENERGIES, ENERGY)} onChange={setEnergy} /></Card>
          <Card><Segmented legend="How stressed do you feel?" name="stress" value={stress as Stress} options={options(STRESSES, STRESS)} onChange={setStress} /></Card>
          {error && <p role="alert" className="rounded-card bg-peach-wash p-4">{error}</p>}
          <Button type="submit" size="lg">Fit my session</Button>
        </form>
      </>
    );
  }

  const usual = buildPlan({ checkIn: null, preferredLevel: state.settings.level, quizAccuracy: quizAccuracy(state.log) });
  const rows: [string, (p: SessionPlan) => string][] = [
    ["Session", (p) => `${p.minutes} minutes`],
    ["Explanations", (p) => LEVEL_LABEL[p.level]],
    ["Quiz", (p) => `${p.questions} questions`],
    ["Format", (p) => FORMAT[p.format]],
    ["Breaks", (p) => `${p.breakMinutes} min after ${p.minutes} min`],
  ];
  const set = (change: Partial<typeof state.override>) => update((s) => ({ override: { ...s.override, ...change }, timer: null }));

  return (
    <m.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, ease: "easeOut" }} className="space-y-4">
      <PageTitle title={plan.headline}>{plan.reasons.join(" ")}</PageTitle>

      <Card>
        <p className="text-lg"><strong>Next step:</strong> {plan.nextStep}</p>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <PaceRibbon plan={usual} label="Your usual session" />
          <PaceRibbon plan={plan} label="Today" />
        </div>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-left">
            <caption className="sr-only">How today&apos;s session differs from your usual one</caption>
            <thead>
              <tr className="border-b border-control">
                <th scope="col" className="py-2 pr-3">What changes</th>
                <th scope="col" className="py-2 pr-3">Usual</th>
                <th scope="col" className="py-2">Today</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(([name, value]) => (
                <tr key={name} className="border-b border-line">
                  <th scope="row" className="py-2 pr-3 font-medium">{name}</th>
                  <td className="py-2 pr-3 text-slate">{value(usual)}</td>
                  <td className="py-2 font-semibold">{value(plan)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/study" className={buttonClass("primary", "lg")}>Start studying</Link>
          <Link href="/focus" className={buttonClass("outline", "lg")}>Open {plan.minutes}-minute timer</Link>
        </div>
      </Card>

      <Card>
        <h2 className="text-lg font-semibold">You decide</h2>
        <p className="mb-4 text-slate">This is only a suggestion. Change anything.</p>
        <div className="space-y-4">
          <Segmented legend="Minutes" name="o-minutes" value={String(plan.minutes)} options={numbers([5, 10, 20, 25, 40], plan.minutes)} onChange={(v) => set({ minutes: Number(v) })} />
          <Segmented legend="Explanations" name="o-level" value={plan.level} options={options<Level>(LEVELS, LEVEL_LABEL)} onChange={(level) => set({ level })} />
          <Segmented legend="Questions" name="o-questions" value={String(plan.questions)} options={numbers([3, 5, 8], plan.questions)} onChange={(v) => set({ questions: Number(v) })} />
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          {Object.keys(state.override).length > 0 && <Button variant="outline" onClick={() => update(() => ({ override: {}, timer: null }))}>Use the suggestion</Button>}
          <Button variant="ghost" onClick={() => setEditing(true)}>Answer again</Button>
        </div>
      </Card>

      {plan.pace === "gentle" && (
        <p className="text-sm text-slate">
          Some days are just hard. If this feeling stays or gets heavy, it can help to talk to someone you trust or a school counsellor.
        </p>
      )}
    </m.div>
  );
}
