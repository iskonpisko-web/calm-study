"use client";
import { useState, type FormEvent } from "react";
import { Button, Card, cx, EngineBadge, Field, fieldClass, PageTitle, Segmented } from "@/components/ui";
import { useAiStatus } from "@/hooks/use-ai-status";
import { usePlan } from "@/hooks/use-plan";
import { useStore } from "@/hooks/use-store";
import { tutorReply } from "@/lib/ai/study";
import { demoTopic } from "@/lib/demo";
import { activeMaterial } from "@/lib/storage/store";
import { LEVEL_LABEL, type Engine } from "@/types";

interface Message {
  role: "user" | "assistant";
  content: string;
  engine?: Engine;
}

const SUGGESTIONS = {
  biology: ["Explain photosynthesis", "Why are leaves green?", "Where does oxygen come from?"],
  history: ["What was the Silk Road?", "What was traded?", "Why did it decline?"],
  own: ["Explain the main idea", "Give me an example", "What should I remember?"],
};

export default function TutorPage() {
  const material = activeMaterial(useStore());
  const plan = usePlan();
  const provider = useAiStatus();
  const [mode, setMode] = useState<"direct" | "socratic">("direct");
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const suggestions = SUGGESTIONS[demoTopic(material?.demoKey)?.key ?? "own"];

  async function send(question: string) {
    const content = question.trim();
    if (!content || busy) return;
    const history: Message[] = [...messages, { role: "user", content }];
    setMessages(history);
    setDraft("");
    setBusy(true);
    const res = await tutorReply(
      material,
      history.map((m) => ({ role: m.role, content: m.content.slice(0, 2000) })),
      { level: plan.level, socratic: mode === "socratic", gentle: plan.pace === "gentle", provider },
    );
    setNotice(res.notice ?? "");
    setMessages([...history, { role: "assistant", content: res.value, engine: res.engine }]);
    setBusy(false);
  }

  return (
    <>
      <PageTitle title="Tutor">
        {material ? `About: ${material.title}. ` : "Add material on the Study page to ask about it. "}
        Answers use {LEVEL_LABEL[plan.level].toLowerCase()} language.
      </PageTitle>
      <Segmented
        legend="How should I help?"
        name="tutor-mode"
        value={mode}
        options={[{ value: "direct", label: "Explain it to me" }, { value: "socratic", label: "Guide me with questions" }]}
        onChange={setMode}
      />
      {!provider && (
        <p className="mt-3 text-sm text-slate">
          No AI key: this tutor gives prepared demo answers or quotes your own material. It cannot check your reasoning.
        </p>
      )}

      <Card className="mt-4">
        <div role="log" aria-label="Conversation" className="space-y-4">
          {!messages.length && <p className="text-slate">Ask anything about your material. No question is too small.</p>}
          {messages.map((m, i) => (
            <div key={i} className={cx("reading rounded-card p-4", m.role === "user" ? "ml-auto bg-wash!" : "border border-line")}>
              <p className="sr-only">{m.role === "user" ? "You:" : "Tutor:"}</p>
              <p className="whitespace-pre-line">{m.content}</p>
              {m.engine && <EngineBadge engine={m.engine} />}
            </div>
          ))}
          {busy && <p className="text-slate">Thinking…</p>}
        </div>
        {notice && <p role="status" className="mt-3 rounded-field bg-peach-wash p-3">{notice}</p>}

        <div className="mt-4 flex flex-wrap gap-2">
          {suggestions.map((s) => <Button key={s} variant="soft" disabled={busy} onClick={() => send(s)}>{s}</Button>)}
        </div>
        <form className="mt-4 flex items-end gap-2" onSubmit={(e: FormEvent) => { e.preventDefault(); send(draft); }}>
          <div className="min-w-0 flex-1">
            <Field label="Your question">
              <input className={fieldClass} value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={500} />
            </Field>
          </div>
          <Button type="submit" disabled={busy || !draft.trim()}>Send</Button>
        </form>
      </Card>
    </>
  );
}
