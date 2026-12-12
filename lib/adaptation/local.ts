import type { AdaptedDoc, AdaptMode, Card, Level, Question } from "@/types";

const PLAIN: Record<string, string> = {
  utilise: "use", utilize: "use", approximately: "about", consequently: "so", therefore: "so",
  furthermore: "also", moreover: "also", however: "but", nevertheless: "still", subsequently: "later",
  commence: "start", terminate: "end", demonstrate: "show", facilitate: "help", obtain: "get",
  numerous: "many", sufficient: "enough", additionally: "also", require: "need", requires: "needs",
  component: "part", components: "parts", primarily: "mainly", prior: "before", purchase: "buy",
};

const STOP = new Set(
  ("the a an and or but of to in on at by for with from as is are was were be been this that these those it its " +
    "their they them he she his her we you not can could will would may might has have had which who whom when " +
    "where how what into than then also such more most some any each other about over under between through").split(" "),
);

// A full stop only ends a sentence when space follows, so "3.14" stays whole.
export const sentences = (text: string): string[] =>
  text
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?]["')\]]?) |(?<=。)/)
    .map((s) => s.trim())
    .filter(Boolean);

const words = (text: string) => text.toLowerCase().match(/[\p{L}][\p{L}'-]+/gu) ?? [];

export function keywords(text: string, count = 8): string[] {
  const seen = new Map<string, number>();
  for (const w of words(text)) {
    if (w.length > 3 && !STOP.has(w)) seen.set(w, (seen.get(w) ?? 0) + 1);
  }
  return [...seen].sort((a, b) => b[1] - a[1] || b[0].length - a[0].length).slice(0, count).map(([w]) => w);
}

function plainWords(sentence: string): string {
  return sentence.replace(/\b[A-Za-z]+\b/g, (word) => {
    const plain = PLAIN[word.toLowerCase()];
    if (!plain) return word;
    return word[0] === word[0].toUpperCase() ? plain[0].toUpperCase() + plain.slice(1) : plain;
  });
}

function splitLong(sentence: string, max: number): string[] {
  if (words(sentence).length <= max) return [sentence];
  // Only split where both halves stay readable clauses; otherwise keep the sentence whole.
  const parts = sentence.split(/;\s+|,\s+(?:and|but)\s+(?=(?:the|this|these|it|they|he|she)\b)/i);
  return parts.map((p) => {
    const t = p.trim().replace(/[,;]$/, "");
    const capital = t[0].toUpperCase() + t.slice(1);
    return /[.!?]$/.test(capital) ? capital : `${capital}.`;
  });
}

export function definitions(text: string) {
  return sentences(text)
    .flatMap((s) => {
      const m = s.match(/^(?:An? |The )?([\p{L}][\p{L} -]{2,40}?) (?:is|are|means|refers to) (.{12,})$/u);
      return m && !STOP.has(m[1].toLowerCase()) ? [{ term: m[1], meaning: m[2] }] : [];
    })
    .slice(0, 6);
}

function ranked(text: string, count: number): string[] {
  const all = sentences(text);
  const keys = new Set(keywords(text, 12));
  const best = all
    .map((s, i) => ({ s, i, score: words(s).filter((w) => keys.has(w)).length / Math.sqrt(words(s).length || 1) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, count);
  return best.sort((a, b) => a.i - b.i).map((x) => x.s);
}

const chunk = <T,>(items: T[], size: number) =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, i) => items.slice(i * size, (i + 1) * size));

export function adaptLocally(text: string, mode: Exclude<AdaptMode, "translate">, level: Level): AdaptedDoc {
  const base = { keywords: keywords(text), definitions: definitions(text), engine: "on-device" as const, lang: "en" };
  const max = { "very-simple": 12, simple: 18, standard: 28, advanced: 999 }[level];
  const perPara = { "very-simple": 1, simple: 2, standard: 3, advanced: 4 }[level];
  const rewrite = (list: string[]) =>
    level === "advanced" ? list : list.flatMap((s) => splitLong(level === "standard" ? s : plainWords(s), max));

  if (mode === "summarize" || mode === "keypoints") {
    const picked = rewrite(ranked(text, mode === "summarize" ? 4 : 7));
    return {
      ...base,
      sections: [
        mode === "summarize"
          ? { heading: "Summary", paragraphs: chunk(picked, 2).map((c) => c.join(" ")), bullets: [] }
          : { heading: "Key points", paragraphs: [], bullets: picked },
      ],
    };
  }

  if (mode === "explain") {
    const all = sentences(text);
    return {
      ...base,
      sections: base.keywords.slice(0, 4).map((word) => ({
        heading: `Where “${word}” appears`,
        paragraphs: [],
        bullets: rewrite(all.filter((s) => s.toLowerCase().includes(word)).slice(0, 2)),
      })),
    };
  }

  const groups = chunk(rewrite(sentences(text)), perPara * 3);
  return {
    ...base,
    sections: groups.map((group, i) => ({
      heading: mode === "notes" ? `Notes ${i + 1} of ${groups.length}` : `Part ${i + 1} of ${groups.length}`,
      paragraphs: mode === "notes" ? [] : chunk(group, perPara).map((c) => c.join(" ")),
      bullets: mode === "notes" ? group : [],
    })),
  };
}

export function quizLocally(text: string, count: number): Question[] {
  const keys = keywords(text, 12);
  const out: Question[] = [];
  for (const s of sentences(text)) {
    if (out.length >= count) break;
    const key = keys.find((k) => !out.some((q) => q.answer === k) && new RegExp(`\\b${k}\\b`, "i").test(s));
    if (!key || keys.length < 4 || words(s).length < 7) continue;
    const others = keys.filter((k) => k !== key).slice(out.length % 3, (out.length % 3) + 3);
    const options = [...others];
    options.splice(out.length % 4, 0, key);
    out.push({
      id: `local-${out.length}`,
      type: "choice",
      prompt: `Fill the gap: ${s.replace(new RegExp(`\\b${key}\\b`, "i"), "_____")}`,
      options,
      answer: key,
      explanation: `Your material says: “${s}”`,
    });
  }
  return out;
}

export function cardsLocally(text: string): Card[] {
  const defs = definitions(text).map((d) => ({ front: `What is ${d.term}?`, back: d.meaning }));
  const gaps = quizLocally(text, 8).map((q) => ({ front: q.prompt, back: q.answer }));
  return [...defs, ...gaps].slice(0, 12).map((c, i) => ({ ...c, id: `card-${i}`, status: "new" as const }));
}

export function tutorLocally(question: string, text: string, socratic: boolean): string {
  const asked = words(question).filter((w) => !STOP.has(w) && w.length > 2);
  const match = sentences(text)
    .map((s) => ({ s, score: asked.filter((w) => s.toLowerCase().includes(w)).length }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, socratic ? 1 : 3)
    .map((x) => x.s);
  if (!match.length) {
    return "I could not find that in your material. Try using a word from the text, or add an AI key for open questions.";
  }
  return socratic
    ? `Here is a clue from your material: “${match[0]}”\n\nIn your own words, what is the most important idea in that sentence? Why might it matter?`
    : `Here is what your material says:\n\n${match.map((s) => `• ${s}`).join("\n")}`;
}
