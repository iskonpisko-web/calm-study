"use client";
import Link from "next/link";
import { useState } from "react";
import { Button, buttonClass, Card, Empty, EngineBadge, PageTitle, Toggle } from "@/components/ui";
import { useAiStatus } from "@/hooks/use-ai-status";
import { usePlan } from "@/hooks/use-plan";
import { useStore } from "@/hooks/use-store";
import { makeCards } from "@/lib/ai/study";
import { activeMaterial, update } from "@/lib/storage/store";
import type { Card as Flashcard, Deck, Material } from "@/types";

export default function FlashcardsPage() {
  const state = useStore();
  const material = activeMaterial(state);
  return (
    <>
      <PageTitle title="Flashcards">Flip, then decide: got it, or see it again.</PageTitle>
      {material ? (
        <Cards key={material.id} material={material} deck={state.decks.find((d) => d.materialId === material.id)} />
      ) : (
        <Empty title="No material yet">
          <Link href="/study" className={buttonClass()}>Add material</Link>
        </Empty>
      )}
    </>
  );
}

function Cards({ material, deck }: { material: Material; deck?: Deck }) {
  const plan = usePlan();
  const provider = useAiStatus();
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [onlyReview, setOnlyReview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  const saveDeck = (next: Deck) => update((s) => ({ decks: [...s.decks.filter((d) => d.materialId !== material.id), next] }));

  async function create() {
    setBusy(true);
    const res = await makeCards(material, plan.level, provider);
    setBusy(false);
    setNotice(res.value.length ? (res.notice ?? "") : "This text is too short for on-device cards. Add a few more sentences.");
    if (res.value.length) saveDeck({ materialId: material.id, engine: res.engine, cards: res.value });
  }

  if (!deck) {
    return (
      <Card>
        <h2 className="text-lg font-semibold">{material.title}</h2>
        {notice && <p role="alert" className="mt-3 rounded-field bg-peach-wash p-3">{notice}</p>}
        <Button size="lg" className="mt-4" disabled={busy} onClick={create}>{busy ? "Making cards…" : "Make flashcards"}</Button>
      </Card>
    );
  }

  const cards = onlyReview ? deck.cards.filter((c) => c.status === "review") : deck.cards;
  const current = Math.min(index, Math.max(0, cards.length - 1));
  const card = cards[current];
  const learned = deck.cards.filter((c) => c.status === "learned").length;

  const go = (to: number) => {
    setIndex((to + cards.length) % cards.length);
    setFlipped(false);
  };

  function mark(status: Flashcard["status"]) {
    saveDeck({ ...deck!, cards: deck!.cards.map((c) => (c.id === card.id ? { ...c, status } : c)) });
    const finished = status === "learned" && card.status !== "learned" && learned + 1 === deck!.cards.length;
    if (finished) {
      update((s) => ({ log: [...s.log, { at: Date.now(), kind: "cards", minutes: Math.ceil(deck!.cards.length / 2), topic: material.title }] }));
    }
    // In the review-only view a learned card leaves the list, so the same position already shows the next one.
    if (onlyReview && status === "learned") setFlipped(false);
    else go(current + 1);
  }

  function shuffle() {
    const mixed = [...deck!.cards];
    for (let i = mixed.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [mixed[i], mixed[j]] = [mixed[j], mixed[i]];
    }
    saveDeck({ ...deck!, cards: mixed });
    setIndex(0);
    setFlipped(false);
  }

  return (
    <div className="space-y-4">
      <EngineBadge engine={deck.engine} />
      {notice && <p className="text-sm">{notice}</p>}
      <p>{learned} of {deck.cards.length} learned</p>
      <progress className="h-3 w-full accent-deep" value={learned} max={deck.cards.length} aria-label="Cards learned" />
      <Toggle label="Only cards to see again" checked={onlyReview} onChange={(v) => { setOnlyReview(v); setIndex(0); setFlipped(false); }} />

      {card ? (
        <>
          <p className="text-sm text-slate">
            Card {current + 1} of {cards.length}
            {card.status !== "new" && ` · marked ${card.status === "learned" ? "learned" : "to see again"}`}
          </p>
          <button type="button" className="flip block w-full text-left" data-flipped={flipped} onClick={() => setFlipped(!flipped)}>
            <span className="flip-inner">
              {[false, true].map((back) => (
                <span
                  key={String(back)}
                  aria-hidden={back !== flipped}
                  className={`reading flex min-h-64 max-w-none! flex-col items-center justify-center gap-3 rounded-card border border-line p-6 text-center shadow-soft ${back ? "flip-back" : ""}`}
                >
                  <span className="text-sm text-slate">{back ? "Answer" : "Question"} · press to flip</span>
                  <span className="text-xl font-semibold">{back ? card.back : card.front}</span>
                  {back && card.example && <span className="text-slate">Example: {card.example}</span>}
                </span>
              ))}
            </span>
          </button>
          <p className="sr-only" aria-live="polite">{flipped ? card.back : ""}</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => go(current - 1)}>Previous</Button>
            <Button variant="outline" onClick={() => go(current + 1)}>Next</Button>
            <Button onClick={() => mark("learned")}>Got it</Button>
            <Button variant="soft" onClick={() => mark("review")}>See again</Button>
            <Button variant="ghost" onClick={shuffle}>Shuffle</Button>
          </div>
        </>
      ) : (
        <Card><p>No cards are waiting for review.</p></Card>
      )}
    </div>
  );
}
