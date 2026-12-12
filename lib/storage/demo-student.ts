import { DEMO_TOPICS, demoMaterial } from "@/lib/demo";
import { dayKey } from "@/lib/progress/stats";
import { update } from "./store";

export function loadDemoStudent(now = Date.now()) {
  const ago = (days: number) => now - days * 86_400_000;
  const inDays = (days: number) => dayKey(ago(-days));
  update((s) => ({
    materials: [...DEMO_TOPICS.map((t) => demoMaterial(t, now)), ...s.materials.filter((m) => m.source !== "demo")],
    activeId: "demo-biology",
    checkIn: null,
    override: {},
    timer: null,
    decks: s.decks.filter((d) => !d.materialId.startsWith("demo-")),
    tasks: [
      ...s.tasks.filter((t) => !t.id.startsWith("demo-")),
      { id: "demo-1", subject: "Biology", topic: "Review photosynthesis", due: inDays(1), minutes: 20, priority: "high", done: false },
      { id: "demo-2", subject: "History", topic: "Silk Road essay plan", due: inDays(4), minutes: 25, priority: "medium", done: false },
      { id: "demo-3", subject: "Biology", topic: "Cell structure test", due: inDays(9), minutes: 25, priority: "medium", done: false },
    ],
    log: [
      ...s.log.filter((e) => !e.sample),
      { at: ago(1), kind: "focus", minutes: 20, topic: "Cells", sample: true },
      { at: ago(2), kind: "quiz", minutes: 5, topic: "Cells", score: 3, total: 5, sample: true },
      { at: ago(4), kind: "focus", minutes: 25, topic: "The Silk Road", sample: true },
    ],
  }));
}
