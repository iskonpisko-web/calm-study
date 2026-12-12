"use client";
import { Button, Card, Field, PageTitle, Segmented, Toggle } from "@/components/ui";
import { useStore } from "@/hooks/use-store";
import { DEFAULT_SETTINGS, INITIAL_STATE, update } from "@/lib/storage/store";
import { LEVEL_LABEL, LEVELS, type Settings } from "@/types";

const set = (change: Partial<Settings>) => update((s) => ({ settings: { ...s.settings, ...change } }));

function Range({ label, value, min, max, step, onChange }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void }) {
  return (
    <Field label={`${label}: ${value}`}>
      <input type="range" className="mt-1 block h-11 w-full accent-deep" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </Field>
  );
}

export default function SettingsPage() {
  const s = useStore().settings;
  return (
    <>
      <PageTitle title="Accessibility">Changes apply at once and are saved on this device.</PageTitle>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          <Card>
            <Segmented
              legend="Reading font"
              name="font"
              value={s.font}
              options={[
                { value: "atkinson", label: "Atkinson Hyperlegible" },
                { value: "opendyslexic", label: "OpenDyslexic" },
                { value: "arial", label: "Arial" },
                { value: "verdana", label: "Verdana" },
              ]}
              onChange={(font) => set({ font })}
            />
            <div className="mt-4">
              <Range label="Text size (px)" value={s.size} min={16} max={32} step={1} onChange={(size) => set({ size })} />
              <Range label="Line spacing" value={s.line} min={1.4} max={2.6} step={0.1} onChange={(line) => set({ line })} />
              <Range label="Letter spacing (em)" value={s.letter} min={0} max={0.15} step={0.01} onChange={(letter) => set({ letter })} />
              <Range label="Paragraph spacing (em)" value={s.para} min={0.8} max={2.5} step={0.1} onChange={(para) => set({ para })} />
            </div>
          </Card>
          <Card>
            <Toggle label="Warm background" checked={s.warm} onChange={(warm) => set({ warm, contrast: warm ? false : s.contrast })} />
            <Toggle label="High contrast" checked={s.contrast} onChange={(contrast) => set({ contrast, warm: contrast ? false : s.warm })} />
            <Toggle label="Focus line" hint="Follows your pointer, or arrow keys in the reading area." checked={s.ruler} onChange={(ruler) => set({ ruler })} />
            <Toggle label="Less clutter" hint="Hides keyword highlighting and word lists while reading." checked={s.declutter} onChange={(declutter) => set({ declutter })} />
            <Toggle label="Reduce motion" checked={s.reduceMotion} onChange={(reduceMotion) => set({ reduceMotion })} />
          </Card>
          <Card>
            <Segmented legend="My usual reading level" name="pref-level" value={s.level} options={LEVELS.map((l) => ({ value: l, label: LEVEL_LABEL[l] }))} onChange={(level) => set({ level })} />
          </Card>
        </div>

        <div className="space-y-4 lg:sticky lg:top-20">
          <section aria-labelledby="preview-title">
            <h2 id="preview-title" className="mb-2 font-semibold">Preview</h2>
            <div className="reading rounded-card border border-line p-5">
              <h3>Plants make food</h3>
              <p>Plants use light, water and carbon dioxide to make <mark>glucose</mark>. They give out oxygen.</p>
              <p>Letter check: b d p q · I l 1 · 0 O</p>
            </div>
          </section>
          <Button variant="outline" onClick={() => set({ ...DEFAULT_SETTINGS, level: s.level })}>Reset reading settings</Button>
          <Card>
            <h2 className="font-semibold">Your data</h2>
            <p className="my-2 text-slate">Materials, check-ins and progress are stored only in this browser.</p>
            <Button
              variant="outline"
              onClick={() => {
                if (window.confirm("Delete all Calm Study data from this browser? This cannot be undone.")) update(() => INITIAL_STATE);
              }}
            >
              Delete all my data
            </Button>
          </Card>
        </div>
      </div>
    </>
  );
}
