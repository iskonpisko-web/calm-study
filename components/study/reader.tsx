"use client";
import { useMemo, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Pause, Play, Square } from "lucide-react";
import { Button, cx, Field, fieldClass } from "@/components/ui";
import { useSpeech } from "@/hooks/use-speech";
import { useStore } from "@/hooks/use-store";
import { layout } from "@/lib/speech/text";
import { update } from "@/lib/storage/store";
import type { AdaptedDoc } from "@/types";

function Highlight({ text, terms }: { text: string; terms: RegExp | null }) {
  if (!terms) return text;
  return text.split(terms).map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));
}

export function Reader({ doc, oneIdea }: { doc: AdaptedDoc; oneIdea: boolean }) {
  const { settings } = useStore();
  const [step, setStep] = useState(0);
  const [ruler, setRuler] = useState(80);
  const current = Math.min(step, doc.sections.length - 1);
  const { sections, spoken } = useMemo(
    () => layout({ sections: oneIdea ? doc.sections.slice(current, current + 1) : doc.sections }),
    [doc, oneIdea, current],
  );
  const speech = useSpeech(spoken, { rate: settings.rate, voice: settings.voice, lang: doc.lang });
  const voices = speech.voices.filter((v) => v.lang.startsWith(doc.lang));

  const terms = useMemo(() => {
    const list = doc.keywords.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).filter(Boolean);
    return list.length ? new RegExp(`\\b(${list.join("|")})\\b`, "gi") : null;
  }, [doc.keywords]);

  const sentence = (s: { text: string; index: number }) => {
    const active = speech.status !== "idle" && speech.index === s.index;
    const word = active ? speech.word : null;
    return (
      <span key={s.index} className={cx(active && "speaking")} aria-current={active || undefined}>
        {word ? (
          <>
            {s.text.slice(0, word[0])}
            <span className="speaking-word">{s.text.slice(...word)}</span>
            {s.text.slice(word[1])}
          </>
        ) : (
          <Highlight text={s.text} terms={settings.declutter ? null : terms} />
        )}{" "}
      </span>
    );
  };

  const follow = (e: PointerEvent<HTMLDivElement>) => {
    if (settings.ruler) setRuler(e.clientY - e.currentTarget.getBoundingClientRect().top);
  };
  const nudge = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!settings.ruler || (e.key !== "ArrowDown" && e.key !== "ArrowUp")) return;
    e.preventDefault();
    const max = e.currentTarget.offsetHeight;
    const by = settings.size * settings.line * (e.key === "ArrowDown" ? 1 : -1);
    setRuler((y) => Math.min(max, Math.max(0, y + by)));
  };

  return (
    <div>
      {speech.supported ? (
        <div className="mb-4 flex flex-wrap items-end gap-3" role="group" aria-label="Read aloud">
          {speech.status === "playing" ? (
            <Button onClick={speech.pause}><Pause aria-hidden className="size-4" /> Pause</Button>
          ) : (
            <Button onClick={speech.status === "paused" ? speech.resume : () => speech.play(0)}>
              <Play aria-hidden className="size-4" /> {speech.status === "paused" ? "Resume" : "Listen"}
            </Button>
          )}
          <Button variant="outline" onClick={speech.stop} disabled={speech.status === "idle"}>
            <Square aria-hidden className="size-4" /> Stop
          </Button>
          <Field label={`Speed ${settings.rate}×`}>
            <input type="range" className="mt-1 block h-11 w-36 accent-deep" min={0.5} max={1.5} step={0.1} value={settings.rate} onChange={(e) => { speech.stop(); update((s) => ({ settings: { ...s.settings, rate: Number(e.target.value) } })); }} />
          </Field>
          {voices.length > 0 ? (
            <Field label="Voice">
              <select className={cx(fieldClass, "max-w-60")} value={settings.voice} onChange={(e) => { speech.stop(); update((s) => ({ settings: { ...s.settings, voice: e.target.value } })); }}>
                <option value="">Automatic</option>
                {voices.map((v) => <option key={v.voiceURI} value={v.voiceURI}>{v.name}</option>)}
              </select>
            </Field>
          ) : (
            <p className="text-sm text-slate">No voice for this language is installed, so your browser will try its default.</p>
          )}
        </div>
      ) : (
        <p className="mb-4 rounded-field bg-peach-wash p-3 text-sm">This browser cannot read aloud. Try Chrome, Edge or Safari.</p>
      )}
      {speech.error && <p role="alert" className="mb-3 rounded-field bg-peach-wash p-3">{speech.error}</p>}

      {/* Focusable so the focus line can be moved with arrow keys. */}
      <div
        className="reading relative rounded-card border border-line p-5 sm:p-8"
        tabIndex={0}
        role="region"
        aria-label={settings.ruler ? "Reading area. Use up and down arrows to move the focus line." : "Reading area"}
        lang={doc.lang}
        onPointerMove={follow}
        onPointerDown={follow}
        onKeyDown={nudge}
      >
        {sections.map((blocks, i) => (
          <section key={i}>
            {blocks.map((block, j) =>
              block.kind === "heading" ? (
                <h3 key={j}>{block.items[0].map(sentence)}</h3>
              ) : block.kind === "paragraph" ? (
                <p key={j}>{block.items[0].map(sentence)}</p>
              ) : (
                <ul key={j}>{block.items.map((item, k) => <li key={k}>{item.map(sentence)}</li>)}</ul>
              ),
            )}
          </section>
        ))}
        {settings.ruler && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 border-y-2 border-deep bg-iris/15"
            style={{ top: `calc(${ruler}px - ${settings.line / 2}em)`, height: `${settings.line}em` }}
          />
        )}
      </div>

      {oneIdea && doc.sections.length > 1 && (
        <div className="mt-4 flex items-center justify-between gap-3">
          <Button variant="outline" disabled={current === 0} onClick={() => setStep(current - 1)}>Previous idea</Button>
          <p aria-live="polite" className="text-sm">Idea {current + 1} of {doc.sections.length}</p>
          <Button disabled={current === doc.sections.length - 1} onClick={() => setStep(current + 1)}>Next idea</Button>
        </div>
      )}

      {!settings.declutter && !oneIdea && doc.definitions.length > 0 && (
        <details className="mt-4 rounded-card border border-line bg-surface p-4">
          <summary className="cursor-pointer font-semibold">Key words ({doc.definitions.length})</summary>
          <dl className="mt-3 space-y-2">
            {doc.definitions.map((d) => (
              <div key={d.term}>
                <dt className="font-semibold">{d.term}</dt>
                <dd className="text-slate">{d.meaning}</dd>
              </div>
            ))}
          </dl>
        </details>
      )}
    </div>
  );
}
