import Link from "next/link";
import { DemoButton } from "@/components/shell/demo-button";
import { PaceRibbon } from "@/components/shell/pace-ribbon";
import { buttonClass } from "@/components/ui";

const LOOP = ["Upload", "Adapt", "Learn", "Quiz", "Check in", "Adjust"];

const HELP = [
  ["Reading is tiring", "Dyslexia-friendly type, spacing, a focus line and text read aloud with highlighting."],
  ["Focus slips", "One idea at a time, short blocks with planned breaks, and one clear next step."],
  ["English is your second language", "Plain-language versions, key word meanings and translation beside the original."],
  ["Exams feel heavy", "A 30-second check-in that makes the session smaller instead of telling you to try harder."],
];

export default function Home() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-14">
      <p className="text-lg font-bold text-deep">Calm Study</p>
      <h1 className="mt-10 max-w-3xl text-4xl font-semibold sm:text-6xl">Study at your pace. Learn without pressure.</h1>
      <p className="mt-5 max-w-[55ch] text-lg text-slate">
        Calm Study changes both what you read and how long you study, based on how you learn and how today is going.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <DemoButton />
        <Link href="/study" className={buttonClass("outline", "lg")}>Use my own material</Link>
      </div>

      <section aria-labelledby="same" className="mt-14 rounded-card border border-line bg-surface p-6 shadow-soft">
        <h2 id="same" className="text-xl font-semibold">Same student, two different days</h2>
        <div className="mt-5 grid gap-6 sm:grid-cols-2">
          <PaceRibbon plan={{ minutes: 25, breakMinutes: 5 }} label="Rested: full text, 8 questions" />
          <PaceRibbon plan={{ minutes: 10, breakMinutes: 5 }} label="Overwhelmed: very simple, 3 questions" />
        </div>
      </section>

      <section aria-labelledby="loop" className="mt-14">
        <h2 id="loop" className="text-xl font-semibold">One loop</h2>
        <ol className="mt-4 flex flex-wrap items-center gap-2">
          {LOOP.map((step, i) => (
            <li key={step} className="flex items-center gap-2">
              <span className="rounded-full bg-wash px-4 py-2 font-medium">{step}</span>
              {i < LOOP.length - 1 && <span aria-hidden>→</span>}
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="who" className="mt-14">
        <h2 id="who" className="text-xl font-semibold">Built for days like these</h2>
        <dl className="mt-4 divide-y divide-line">
          {HELP.map(([need, answer]) => (
            <div key={need} className="grid gap-1 py-4 sm:grid-cols-[16rem_1fr]">
              <dt className="font-semibold">{need}</dt>
              <dd className="text-slate">{answer}</dd>
            </div>
          ))}
        </dl>
      </section>

      <p className="mt-10 text-sm text-slate">
        Calm Study is a study tool. It does not diagnose or treat any condition. Your check-ins stay in this browser.
      </p>
    </main>
  );
}
