"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button, buttonClass, Card, cx, Empty, EngineBadge, Field, fieldClass, PageTitle } from "@/components/ui";
import { useAiStatus } from "@/hooks/use-ai-status";
import { usePlan } from "@/hooks/use-plan";
import { useStore } from "@/hooks/use-store";
import { makeQuiz } from "@/lib/ai/study";
import { isCorrect, pickQuestions } from "@/lib/quiz/grade";
import { activeMaterial, update } from "@/lib/storage/store";
import type { Engine, Material, Question } from "@/types";

export default function QuizPage() {
  const material = activeMaterial(useStore());
  return (
    <>
      <PageTitle title="Quiz">Mistakes are part of learning. There is no timer.</PageTitle>
      {material ? (
        <Quiz key={material.id} material={material} />
      ) : (
        <Empty title="Nothing to quiz yet">
          <Link href="/study" className={buttonClass()}>Add material</Link>
        </Empty>
      )}
    </>
  );
}

interface Answer {
  question: Question;
  given: string;
  correct: boolean;
}

function Quiz({ material }: { material: Material }) {
  const plan = usePlan();
  const provider = useAiStatus();
  const gentle = plan.pace === "gentle";
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [engine, setEngine] = useState<Engine>("demo");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [index, setIndex] = useState(0);
  const [given, setGiven] = useState("");
  const [result, setResult] = useState<boolean | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [done, setDone] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (questions) heading.current?.focus();
  }, [questions, index, done]);

  async function start(fresh: boolean) {
    setBusy(true);
    const res = await makeQuiz(material, { level: plan.level, count: plan.questions, gentle, provider, fresh });
    const chosen = pickQuestions(res.value, plan.questions, gentle, plan.pace === "stretch");
    setBusy(false);
    setEngine(res.engine);
    setNotice(chosen.length ? (res.notice ?? "") : "This text is too short for an on-device quiz. Add a few more sentences.");
    setQuestions(chosen.length ? chosen : null);
    setIndex(0);
    setGiven("");
    setResult(null);
    setAnswers([]);
    setDone(false);
  }

  if (!questions) {
    return (
      <Card>
        <h2 className="text-lg font-semibold">{material.title}</h2>
        <p className="mt-1">
          {plan.questions} questions{gentle ? ", choice and true or false only, because today is a gentle day" : ""}.
        </p>
        {notice && <p role="alert" className="mt-3 rounded-field bg-peach-wash p-3">{notice}</p>}
        <Button size="lg" className="mt-4" disabled={busy} onClick={() => start(false)}>{busy ? "Preparing…" : "Start quiz"}</Button>
      </Card>
    );
  }

  if (done) {
    const score = answers.filter((a) => a.correct).length;
    const missed = answers.filter((a) => !a.correct);
    return (
      <Card>
        <h2 ref={heading} tabIndex={-1} className="text-2xl font-semibold">
          {score} of {answers.length} correct
        </h2>
        <p className="mt-2">{missed.length ? "Nice work finishing. Here is what to look at again." : "You got all of them. Well done."}</p>
        {missed.length > 0 && (
          <ul className="mt-4 space-y-3">
            {missed.map((a) => (
              <li key={a.question.id} className="rounded-field bg-peach-wash p-4">
                <p className="font-medium">{a.question.prompt}</p>
                <p className="mt-1">Your answer: {a.given}</p>
                <p>Answer: <strong>{a.question.answer}</strong></p>
                <p className="text-slate">{a.question.explanation}</p>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-5 flex flex-wrap gap-3">
          <Button onClick={() => start(false)}>Try again</Button>
          {provider && <Button variant="outline" disabled={busy} onClick={() => start(true)}>New AI questions</Button>}
          <Link href="/checkin" className={buttonClass("outline")}>Check in</Link>
          <Link href="/progress" className={buttonClass("ghost")}>See progress</Link>
        </div>
      </Card>
    );
  }

  const question = questions[index];
  const last = index === questions.length - 1;

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!given.trim() || result !== null) return;
    setResult(isCorrect(question, given));
  }

  function next() {
    const all = [...answers, { question, given, correct: result! }];
    setAnswers(all);
    setGiven("");
    setResult(null);
    if (!last) return setIndex(index + 1);
    update((s) => ({
      log: [...s.log, { at: Date.now(), kind: "quiz", minutes: all.length, topic: material.title, score: all.filter((a) => a.correct).length, total: all.length, pace: plan.pace }],
    }));
    setDone(true);
  }

  return (
    <Card>
      <EngineBadge engine={engine} />
      {notice && <p className="mt-2 text-sm">{notice}</p>}
      <p className="mt-3 text-sm text-slate">Question {index + 1} of {questions.length}</p>
      <progress className="h-2 w-full accent-deep" value={index} max={questions.length} aria-label="Quiz progress" />
      <form onSubmit={submit} className="reading mt-3">
        <h2 ref={heading} tabIndex={-1} id="question" className="mb-4 font-semibold">{question.prompt}</h2>
        {question.type === "short" ? (
          <Field label="Your answer">
            <input className={fieldClass} value={given} onChange={(e) => setGiven(e.target.value)} readOnly={result !== null} autoComplete="off" maxLength={200} />
          </Field>
        ) : (
          <fieldset aria-labelledby="question" className="space-y-2">
            {question.options.map((option) => (
              <label
                key={option}
                className={cx(
                  "flex min-h-12 cursor-pointer items-center gap-3 rounded-field border border-control px-4 py-2 has-checked:border-deep has-checked:bg-wash",
                  result !== null && option === question.answer && "bg-mint-wash! font-semibold",
                )}
              >
                <input type="radio" name="answer" className="accent-deep" checked={given === option} disabled={result !== null} onChange={() => setGiven(option)} />
                {option}
                {result !== null && option === question.answer && <span className="ml-auto text-sm">Correct answer</span>}
              </label>
            ))}
          </fieldset>
        )}

        <div role="status">
          {result !== null && (
            <div className={cx("mt-4 rounded-field p-4", result ? "bg-mint-wash" : "bg-peach-wash")}>
              <p className="font-semibold">{result ? "Yes, that's it." : "Not quite. Let's understand why."}</p>
              {!result && question.type === "short" && <p>A good answer: {question.answer}</p>}
              <p>{question.explanation}</p>
              {!result && question.type === "short" && (
                <Button variant="ghost" onClick={() => setResult(true)}>My answer meant the same</Button>
              )}
            </div>
          )}
        </div>

        <div className="mt-4">
          {result === null ? (
            <Button type="submit" disabled={!given.trim()}>Submit answer</Button>
          ) : (
            <Button onClick={next}>{last ? "See result" : "Next question"}</Button>
          )}
        </div>
      </form>
    </Card>
  );
}
