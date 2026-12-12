"use client";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

export type SpeechStatus = "idle" | "playing" | "paused";

const supported = () => typeof window !== "undefined" && "speechSynthesis" in window;
const noVoices: SpeechSynthesisVoice[] = [];
let voiceCache = noVoices;

function subscribeVoices(change: () => void) {
  if (!supported()) return () => {};
  const read = () => {
    voiceCache = window.speechSynthesis.getVoices();
    change();
  };
  read();
  window.speechSynthesis.addEventListener("voiceschanged", read);
  return () => window.speechSynthesis.removeEventListener("voiceschanged", read);
}

export function useSpeech(sentences: string[], opts: { rate: number; voice: string; lang: string }) {
  const voices = useSyncExternalStore(subscribeVoices, () => voiceCache, () => noVoices);
  const [status, setStatus] = useState<SpeechStatus>("idle");
  const [index, setIndex] = useState(-1);
  const [word, setWord] = useState<[number, number] | null>(null);
  const [error, setError] = useState("");
  const run = useRef(0);
  const options = useRef(opts);
  useEffect(() => {
    options.current = opts;
  });

  const stop = useCallback(() => {
    run.current++;
    if (supported()) window.speechSynthesis.cancel();
    setStatus("idle");
    setIndex(-1);
    setWord(null);
  }, []);

  // One utterance per sentence: long utterances are cut off by some browsers.
  const speakFrom = useCallback(
    function speak(start: number, id: number) {
      if (id !== run.current) return;
      if (start >= sentences.length) return stop();
      const { rate, voice, lang } = options.current;
      const utterance = new SpeechSynthesisUtterance(sentences[start]);
      const all = window.speechSynthesis.getVoices();
      const chosen =
        all.find((v) => v.voiceURI === voice && v.lang.startsWith(lang)) ??
        all.find((v) => v.lang.startsWith(lang) && v.localService);
      if (chosen) utterance.voice = chosen;
      utterance.lang = chosen?.lang ?? lang;
      utterance.rate = rate;
      utterance.onstart = () => {
        if (id !== run.current) return;
        setIndex(start);
        setWord(null);
      };
      utterance.onboundary = (e) => {
        if (id !== run.current || (e.name && e.name !== "word")) return;
        const rest = sentences[start].slice(e.charIndex);
        setWord([e.charIndex, e.charIndex + (rest.match(/^\S+/)?.[0].length ?? 0)]);
      };
      utterance.onend = () => speak(start + 1, id);
      utterance.onerror = (e) => {
        if (id !== run.current || e.error === "interrupted" || e.error === "canceled") return;
        setError("This browser could not play that voice. Try another voice.");
        stop();
      };
      window.speechSynthesis.speak(utterance);
    },
    [sentences, stop],
  );

  const play = useCallback(
    (from = 0) => {
      if (!supported()) return;
      window.speechSynthesis.cancel();
      setError("");
      setStatus("playing");
      setIndex(from);
      speakFrom(from, ++run.current);
    },
    [speakFrom],
  );

  const pause = () => {
    window.speechSynthesis.pause();
    setStatus("paused");
  };
  const resume = () => {
    window.speechSynthesis.resume();
    setStatus("playing");
  };

  useEffect(() => stop, [sentences, stop]);

  return { supported: supported(), voices, status, index, word, error, play, pause, resume, stop };
}
