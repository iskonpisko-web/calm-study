"use client";
import { useState, type DragEvent, type FormEvent } from "react";
import { Upload } from "lucide-react";
import { Button, Card, cx, Field, fieldClass, Segmented } from "@/components/ui";
import { MAX_TEXT } from "@/lib/ai/schemas";
import { DEMO_TOPICS, demoMaterial } from "@/lib/demo";
import { MAX_FILE_BYTES, readFile } from "@/lib/extract/file";
import { addMaterial } from "@/lib/storage/store";
import type { Material } from "@/types";

type Tab = "text" | "file" | "link";

export function AddMaterial({ onAdded }: { onAdded?: () => void }) {
  const [tab, setTab] = useState<Tab>("text");
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);

  function save(body: string, source: Material["source"], name: string) {
    const original = body.trim().slice(0, MAX_TEXT);
    if (original.length < 40) return setError("Add at least a few sentences (40 characters).");
    addMaterial({
      id: `m-${Date.now()}`,
      title: (name.trim() || original.split(/\s+/).slice(0, 6).join(" ")).slice(0, 80),
      source,
      original,
      createdAt: Date.now(),
      adaptations: {},
    });
    setText("");
    setTitle("");
    setUrl("");
    setError("");
    setStatus(body.length > MAX_TEXT ? `Saved the first ${MAX_TEXT} characters.` : "Saved.");
    onAdded?.();
  }

  async function run(job: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await job();
    } catch (e) {
      setStatus("");
      setError(e instanceof Error ? e.message : "That did not work. Try pasting the text.");
    } finally {
      setBusy(false);
    }
  }

  const upload = (file?: File) =>
    file &&
    run(async () => {
      const result = await readFile(file, setStatus);
      save(result.text, result.source, title || file.name.replace(/\.\w+$/, ""));
    });

  const drop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (!busy) upload(e.dataTransfer.files[0]);
  };

  const fetchLink = (e: FormEvent) => {
    e.preventDefault();
    run(async () => {
      setStatus("Opening the page…");
      const response = await fetch("/api/fetch-url", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url }) });
      const json = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(json.message ?? "That page could not be opened.");
      save(json.text, "url", title || new URL(url).hostname);
    });
  };

  return (
    <Card aria-labelledby="add-title">
      <h2 id="add-title" className="text-lg font-semibold">Add something to study</h2>
      <div className="my-3 flex flex-wrap items-center gap-2">
        <span className="text-sm text-slate">Samples:</span>
        {DEMO_TOPICS.map((t) => (
          <Button key={t.key} variant="soft" onClick={() => { addMaterial(demoMaterial(t)); onAdded?.(); }}>
            {t.subject}: {t.title}
          </Button>
        ))}
      </div>
      <Segmented
        legend="Where is your material?"
        hideLegend
        name="source"
        value={tab}
        options={[{ value: "text", label: "Paste text" }, { value: "file", label: "PDF or photo" }, { value: "link", label: "Web link" }]}
        onChange={(v) => { setTab(v); setError(""); setStatus(""); }}
      />
      <div className="mt-4 space-y-3">
        <Field label="Title (optional)">
          <input className={fieldClass} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} />
        </Field>

        {tab === "text" && (
          <form onSubmit={(e) => { e.preventDefault(); save(text, "text", title); }} className="space-y-3">
            <Field label="Your text" hint={`${text.length} of ${MAX_TEXT} characters`}>
              <textarea className={fieldClass} rows={8} value={text} onChange={(e) => setText(e.target.value)} />
            </Field>
            <Button type="submit">Save material</Button>
          </form>
        )}

        {tab === "file" && (
          <label
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={drop}
            className={cx("flex cursor-pointer flex-col items-center gap-2 rounded-card border-2 border-dashed border-control p-8 text-center has-focus-visible:outline-3 has-focus-visible:outline-deep", dragging && "bg-wash")}
          >
            <Upload aria-hidden />
            <span className="font-medium">Drop a file here or choose one</span>
            <span className="text-sm text-slate">PDF, photo of a page (English) or .txt, up to {MAX_FILE_BYTES / 1024 / 1024} MB. Files are read on your device.</span>
            <input type="file" className="sr-only" disabled={busy} accept=".pdf,.txt,.md,image/*,application/pdf,text/plain" onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ""; }} />
          </label>
        )}

        {tab === "link" && (
          <form onSubmit={fetchLink} className="space-y-3">
            <Field label="Link to an article" hint="Public pages only. If it fails, paste the text instead.">
              <input type="url" required className={fieldClass} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://" />
            </Field>
            <Button type="submit" disabled={busy}>Get the text</Button>
          </form>
        )}
      </div>
      <p role="status" className="mt-3 text-sm">{status}</p>
      {error && <p role="alert" className="mt-2 rounded-field bg-peach-wash p-3">{error}</p>}
    </Card>
  );
}
