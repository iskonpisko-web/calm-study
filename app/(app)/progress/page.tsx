"use client";
import { Card, PageTitle } from "@/components/ui";
import { useStore } from "@/hooks/use-store";
import { streak, totals, week } from "@/lib/progress/stats";

export default function ProgressPage() {
  const log = useStore().log;
  const all = totals(log);
  const days = week(log);
  const max = Math.max(30, ...days.map((d) => d.minutes));
  const run = streak(log);
  const stats: [string, string][] = [
    ["Study sessions", String(all.sessions)],
    ["Minutes studied", String(all.minutes)],
    ["Quizzes done", String(all.quizzes)],
    ["Average quiz score", all.average === null ? "No quiz yet" : `${all.average}%`],
    ["Current streak", `${run} ${run === 1 ? "day" : "days"}`],
  ];

  return (
    <>
      <PageTitle title="Progress">
        A record of what you did, not a measure of your worth. Some weeks are quieter, and that is normal.
      </PageTitle>
      {log.some((e) => e.sample) && <p className="mb-3 text-sm text-slate">Includes sample data from the demo student.</p>}
      <Card>
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-5">
          {stats.map(([name, value]) => (
            <div key={name} className="flex flex-col-reverse justify-end">
              <dt className="text-sm text-slate">{name}</dt>
              <dd className="text-2xl font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
      </Card>

      <Card className="mt-4">
        <h2 className="text-lg font-semibold">Last 7 days (minutes)</h2>
        <ul className="mt-4 flex h-48 items-end gap-2">
          {days.map((d) => (
            <li key={d.key} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
              <span className="text-sm">{d.minutes}</span>
              <span aria-hidden className="w-full max-w-12 rounded-t-lg bg-iris" style={{ height: `${(d.minutes / max) * 70}%`, minHeight: d.minutes ? 4 : 0 }} />
              <span className="text-sm text-slate">{d.label}</span>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="mt-4">
        <h2 className="text-lg font-semibold">Topics you touched</h2>
        {all.topics.length ? (
          <ul className="mt-3 flex flex-wrap gap-2">
            {all.topics.map((t) => <li key={t} className="rounded-full bg-mint-wash px-4 py-1">{t}</li>)}
          </ul>
        ) : (
          <p className="mt-2 text-slate">Your first session will appear here.</p>
        )}
      </Card>
    </>
  );
}
