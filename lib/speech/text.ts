import type { AdaptedDoc } from "@/types";
import { sentences } from "@/lib/adaptation/local";

export interface Block {
  kind: "heading" | "paragraph" | "bullets";
  items: { text: string; index: number }[][];
}

// One numbering shared by the screen and the voice, so highlighting cannot drift.
export function layout(doc: Pick<AdaptedDoc, "sections">) {
  const spoken: string[] = [];
  const take = (text: string) =>
    sentences(text).map((t) => {
      spoken.push(t);
      return { text: t, index: spoken.length - 1 };
    });

  const sections = doc.sections.map((section) => {
    const blocks: Block[] = [{ kind: "heading", items: [take(section.heading)] }];
    for (const p of section.paragraphs) blocks.push({ kind: "paragraph", items: [take(p)] });
    if (section.bullets.length) blocks.push({ kind: "bullets", items: section.bullets.map(take) });
    return blocks;
  });

  return { sections, spoken };
}
