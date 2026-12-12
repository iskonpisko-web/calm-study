"use client";
import Link from "next/link";
import { useState } from "react";
import { AddMaterial } from "@/components/study/add-material";
import { Reader } from "@/components/study/reader";
import { Button, buttonClass, Card, EngineBadge, Field, fieldClass, PageTitle, Segmented, Toggle } from "@/components/ui";
import { useAiStatus } from "@/hooks/use-ai-status";
import { usePlan } from "@/hooks/use-plan";
import { useStore } from "@/hooks/use-store";
import { adapt } from "@/lib/ai/study";
import { demoAdaptation, demoTopic } from "@/lib/demo";
import { activeMaterial, update } from "@/lib/storage/store";
import { ADAPT_MODES, LANGUAGES, LEVEL_LABEL, LEVELS, MODE_LABEL, type AdaptedDoc, type AdaptMode, type Level, type Material } from "@/types";

export default function StudyPage() {
  const state = useStore();
  const material = activeMaterial(state);
  const [adding, setAdding] = useState(false);

  return (
    <>
      <PageTitle title="Study">Choose a material, then make it fit you.</PageTitle>
      {state.materials.length > 0 && (
        <div className="mb-4 flex flex-wrap items-end gap-3">
          <Field label="Material">
            <select className={`${fieldClass} min-w-56`} value={material?.id ?? ""} onChange={(e) => update(() => ({ activeId: e.target.value }))}>
              {state.materials.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
            </select>
          </Field>
          <Button variant="outline" aria-expanded={adding} onClick={() => setAdding(!adding)}>Add material</Button>
          {material && (
            <Button
              variant="ghost"
              onClick={() => {
                if (window.confirm(`Remove “${material.title}” from this device?`)) {
                  update((s) => ({ materials: s.materials.filter((m) => m.id !== material.id), decks: s.decks.filter((d) => d.materialId !== material.id), activeId: null }));
                }
              }}
            >
              Remove
            </Button>
          )}
        </div>
      )}
      {(adding || !material) && <div className="mb-4"><AddMaterial onAdded={() => setAdding(false)} /></div>}
      {material && <Workspace key={material.id} material={material} />}
    </>
  );
}

function Workspace({ material }: { material: Material }) {
  const plan = usePlan();
  const provider = useAiStatus();
  const gentle = plan.pace === "gentle";
  const [mode, setMode] = useState<AdaptMode>("simplify");
  // Null means "follow today's plan"; a choice here is the student's own override.
  const [picked, setPicked] = useState<Level | null>(null);
  const [lang, setLang] = useState("es");
  const [side, setSide] = useState(false);
  const [oneIdeaChoice, setOneIdea] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [round, setRound] = useState(0);
  const level = picked ?? plan.level;
  const oneIdea = oneIdeaChoice ?? plan.format === "one-idea";
  const key = `${mode}:${level}:${mode === "translate" ? lang : "en"}`;
  const saved = material.adaptations[key];
  // Sample topics are instant, so they are derived during render and follow a new check-in at once.
  const topic = demoTopic(material.demoKey);
  const sample = topic && demoAdaptation(topic, mode, level, lang);
  const doc: AdaptedDoc | undefined = saved ?? sample ?? undefined;

  async function generate() {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const result = await adapt(material, { mode, level, lang, gentle, provider, fresh: !!doc });
      setNotice(result.notice ?? "");
      update((s) => ({
        materials: s.materials.map((m) => (m.id === material.id ? { ...m, adaptations: { ...m.adaptations, [key]: result.value } } : m)),
      }));
      setRound((r) => r + 1);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Adapting did not work. Try again.");
    } finally {
      setBusy(false);
    }
  }

  const clearMessages = () => {
    setNotice("");
    setError("");
  };

  // A sample with no live AI has nothing new to generate, so no button pretends otherwise.
  const canRun = !sample || !!provider;

  return (
    <div className="space-y-4">
      {gentle && (
        <p className="rounded-card bg-mint-wash p-4">
          <strong>Gentle mode is on.</strong> Explanations are {LEVEL_LABEL[level].toLowerCase()} and you see one idea at a time. {plan.reasons[0]}
        </p>
      )}
      <Card>
        <div className="space-y-4">
          <Segmented legend="What should I do with it?" name="mode" value={mode} options={ADAPT_MODES.map((m) => ({ value: m, label: MODE_LABEL[m] }))} onChange={(m) => { setMode(m); clearMessages(); }} />
          {mode === "translate" ? (
            <Field label="Language">
              <select className={`${fieldClass} max-w-60`} value={lang} onChange={(e) => { setLang(e.target.value); clearMessages(); }}>
                {LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
              </select>
            </Field>
          ) : (
            <Segmented
              legend={picked ? "Reading level (your choice)" : "Reading level (from today's plan)"}
              name="level"
              value={level}
              options={LEVELS.map((l) => ({ value: l, label: LEVEL_LABEL[l] }))}
              onChange={(l) => { setPicked(l); clearMessages(); }}
            />
          )}
          <div className="flex flex-wrap items-center gap-3">
            {canRun && (
              <Button onClick={generate} disabled={busy}>
                {busy ? "Working…" : doc ? "Regenerate" : mode === "translate" ? "Translate" : "Adapt material"}
              </Button>
            )}
            <p className="text-sm text-slate">
              {provider
                ? `Live AI: ${provider === "claude" ? "Claude" : "Gemini"}. Text you adapt is sent to it.`
                : "No AI key: sample topics show prepared demo content, your own text is processed on this device."}
            </p>
          </div>
        </div>
      </Card>

      {error && <p role="alert" className="rounded-card bg-peach-wash p-4">{error}</p>}
      {notice && <p role="status" className="rounded-card bg-peach-wash p-4">{notice}</p>}

      <div className="flex flex-wrap gap-x-8">
        <Toggle label="One idea at a time" checked={oneIdea} onChange={setOneIdea} />
        <Toggle label="Show original beside it" checked={side} onChange={setSide} />
        <Link href="/settings" className="flex min-h-11 items-center font-medium text-deep underline">Font and spacing</Link>
      </div>

      <div className={side ? "grid items-start gap-4 lg:grid-cols-2" : ""}>
        {side && (
          <section aria-labelledby="original-title">
            <h2 id="original-title" className="mb-2 font-semibold">Original</h2>
            <div className="reading rounded-card border border-line p-5">
              {material.original.split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}
            </div>
          </section>
        )}
        <section aria-labelledby="adapted-title">
          <h2 id="adapted-title" className="mb-2 font-semibold">
            {doc ? `${MODE_LABEL[mode]} · ${mode === "translate" ? (LANGUAGES.find((l) => l.code === lang)?.label ?? lang) : LEVEL_LABEL[level]}` : "Original text"}
          </h2>
          {doc ? (
            <>
              <div className="mb-3"><EngineBadge engine={doc.engine} /></div>
              {doc.engine === "demo" && mode !== "simplify" && mode !== "translate" && (
                <p className="mb-3 text-sm text-slate">This demo sample is the same at every reading level.</p>
              )}
              <Reader key={`${key}:${round}`} doc={doc} oneIdea={oneIdea} />
            </>
          ) : (
            <Reader key="original" doc={{ sections: [{ heading: material.title, paragraphs: material.original.split(/\n{2,}/), bullets: [] }], keywords: [], definitions: [], engine: "on-device", lang: "en" }} oneIdea={false} />
          )}
        </section>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link href="/quizzes" className={buttonClass("primary", "lg")}>Quiz me ({plan.questions} questions)</Link>
        <Link href="/flashcards" className={buttonClass("outline", "lg")}>Make flashcards</Link>
        <Link href="/tutor" className={buttonClass("outline", "lg")}>Ask the tutor</Link>
      </div>
    </div>
  );
}
