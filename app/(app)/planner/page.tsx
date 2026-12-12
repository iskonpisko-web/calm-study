"use client";
import { useState, type FormEvent } from "react";
import { z } from "zod";
import { Button, Card, cx, Field, fieldClass, PageTitle } from "@/components/ui";
import { useStore } from "@/hooks/use-store";
import { generatePlan } from "@/lib/planner/generate";
import { dayKey } from "@/lib/progress/stats";
import { update } from "@/lib/storage/store";
import type { Task } from "@/types";

const taskSchema = z.object({
  subject: z.string().trim().min(1, "Add a subject.").max(60),
  topic: z.string().trim().min(1, "Add a topic.").max(120),
  due: z.iso.date("Choose a date."),
  minutes: z.coerce.number().int().min(5, "At least 5 minutes.").max(240, "At most 240 minutes."),
  priority: z.enum(["low", "medium", "high"]),
});

const nice = (day: string) => new Date(`${day}T00:00`).toLocaleDateString("en", { weekday: "short", day: "numeric", month: "short" });
const patch = (id: string, change: Partial<Task>) => update((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...change } : t)) }));

export default function PlannerPage() {
  const tasks = useStore().tasks;
  const [error, setError] = useState("");
  const [planMessage, setPlanMessage] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [today] = useState(() => dayKey(Date.now()));
  const open = tasks.filter((t) => !t.done).sort((a, b) => a.due.localeCompare(b.due));
  const done = tasks.filter((t) => t.done);
  const groups = [...new Set(open.map((t) => t.due))];

  function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const parsed = taskSchema.safeParse(Object.fromEntries(new FormData(form)));
    if (!parsed.success) return setError(parsed.error.issues[0].message);
    update((s) => ({ tasks: [...s.tasks, { ...parsed.data, id: `t-${Date.now()}`, done: false }] }));
    setError("");
    form.reset();
  }

  function generate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const result = generatePlan({
      subject: String(data.get("subject")),
      topics: String(data.get("topics")).split(/[\n,]/),
      examDate: String(data.get("examDate")),
      dailyMinutes: Number(data.get("daily")) || 30,
    });
    if (result.tasks.length) update((s) => ({ tasks: [...s.tasks, ...result.tasks] }));
    setPlanMessage(
      [result.tasks.length ? `Added ${result.tasks.length} study blocks. Edit any of them below.` : "", result.warning].filter(Boolean).join(" "),
    );
  }

  const row = (t: Task) =>
    editing === t.id ? (
      <li key={t.id} className="flex flex-wrap items-end gap-2 py-3">
        <Field label="Topic"><input className={fieldClass} defaultValue={t.topic} onBlur={(e) => e.target.value.trim() && patch(t.id, { topic: e.target.value.trim() })} /></Field>
        <Field label="Date"><input type="date" className={fieldClass} value={t.due} onChange={(e) => e.target.value && patch(t.id, { due: e.target.value })} /></Field>
        <Field label="Minutes"><input type="number" min={5} max={240} className={`${fieldClass} w-24`} value={t.minutes} onChange={(e) => patch(t.id, { minutes: Number(e.target.value) })} /></Field>
        <Button onClick={() => setEditing(null)}>Done editing</Button>
      </li>
    ) : (
      <li key={t.id} className="flex flex-wrap items-center gap-3 py-3">
        <label className="flex min-h-11 flex-1 cursor-pointer items-center gap-3">
          <input type="checkbox" className="size-5 shrink-0 accent-deep" checked={t.done} onChange={(e) => patch(t.id, { done: e.target.checked })} />
          <span>
            <span className={cx("font-medium", t.done && "line-through")}>{t.topic}</span>
            <span className="block text-sm text-slate">{t.subject} · {t.minutes} min · {t.priority} priority</span>
          </span>
        </label>
        <Button variant="ghost" onClick={() => setEditing(t.id)} aria-label={`Edit ${t.topic}`}>Edit</Button>
        <Button variant="ghost" onClick={() => update((s) => ({ tasks: s.tasks.filter((x) => x.id !== t.id) }))} aria-label={`Delete ${t.topic}`}>Delete</Button>
      </li>
    );

  return (
    <>
      <PageTitle title="Planner">Small blocks, rest days included.</PageTitle>
      <div className="grid items-start gap-4 md:grid-cols-2">
        <Card>
          <h2 className="mb-3 text-lg font-semibold">Plan for an exam</h2>
          <form onSubmit={generate} className="space-y-3">
            <Field label="Subject"><input name="subject" className={fieldClass} required maxLength={60} /></Field>
            <Field label="Topics" hint="One per line or separated by commas."><textarea name="topics" rows={3} className={fieldClass} required maxLength={600} /></Field>
            <Field label="Exam date"><input type="date" name="examDate" min={today} className={fieldClass} required /></Field>
            <Field label="Minutes a day"><input type="number" name="daily" min={10} max={240} defaultValue={50} className={fieldClass} /></Field>
            <Button type="submit">Make my plan</Button>
            <p className="text-sm text-slate">Built by simple rules on your device, not by AI.</p>
          </form>
          <p role="status" className="mt-3">{planMessage}</p>
        </Card>

        <Card>
          <h2 className="mb-3 text-lg font-semibold">Add one task</h2>
          <form onSubmit={add} className="space-y-3" noValidate>
            <Field label="Subject"><input name="subject" className={fieldClass} maxLength={60} /></Field>
            <Field label="Topic"><input name="topic" className={fieldClass} maxLength={120} /></Field>
            <Field label="Deadline"><input type="date" name="due" className={fieldClass} /></Field>
            <Field label="Minutes"><input type="number" name="minutes" defaultValue={25} className={fieldClass} /></Field>
            <Field label="Priority">
              <select name="priority" defaultValue="medium" className={fieldClass}>
                <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
              </select>
            </Field>
            {error && <p role="alert" className="rounded-field bg-peach-wash p-3">{error}</p>}
            <Button type="submit">Add task</Button>
          </form>
        </Card>
      </div>

      <Card className="mt-4">
        <h2 className="text-lg font-semibold">Coming up</h2>
        {!open.length && <p className="mt-2 text-slate">Nothing waiting.</p>}
        {groups.map((day) => (
          <div key={day} className="mt-4">
            <h3 className="font-semibold">
              {day === today ? "Today" : nice(day)}
              {day < today && <span className="ml-2 text-sm font-normal text-slate">past date, move it when you like</span>}
            </h3>
            <ul className="divide-y divide-line">{open.filter((t) => t.due === day).map(row)}</ul>
          </div>
        ))}
        {done.length > 0 && (
          <details className="mt-4">
            <summary className="min-h-11 cursor-pointer font-medium">Completed ({done.length})</summary>
            <ul className="divide-y divide-line">{done.map(row)}</ul>
          </details>
        )}
      </Card>
    </>
  );
}
