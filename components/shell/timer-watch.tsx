"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useStore } from "@/hooks/use-store";
import { remaining } from "@/lib/session/timer";
import { activeMaterial, getState, update } from "@/lib/storage/store";

export const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

export function useNow(active: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [active]);
  return now;
}

// Lives in the shell so a session finishes (and is logged) on any page.
export function TimerWatch({ onDone, showLink }: { onDone: (message: string) => void; showLink: boolean }) {
  const timer = useStore().timer;
  const now = useNow(!!timer?.endsAt);
  const left = timer ? Math.min(timer.seconds, remaining(timer, now)) : 0;

  useEffect(() => {
    const t = getState().timer;
    if (!t?.endsAt || remaining(t, Date.now()) > 0) return;
    const studied = t.phase === "focus" || t.phase === "custom";
    const message = studied ? "Study block finished. Time for a break." : "Break finished. Start again when you are ready.";
    update((s) => ({
      timer: { ...t, endsAt: null, left: 0 },
      log: studied
        ? [...s.log, { at: Date.now(), kind: "focus", minutes: Math.round(t.seconds / 60), topic: activeMaterial(s)?.title ?? "" }]
        : s.log,
    }));
    onDone(message);
    if ("Notification" in window && Notification.permission === "granted") {
      try {
        new Notification("Calm Study", { body: message });
      } catch {
        // Some mobile browsers only allow notifications from a service worker; the on-screen message still shows.
      }
    }
  }, [now, onDone]);

  if (!showLink || !timer?.endsAt) return null;
  return (
    <Link href="/focus" className="rounded-full bg-wash px-3 py-1 text-sm font-semibold text-deep tabular-nums">
      {clock(left)} <span className="sr-only">left on the timer</span>
    </Link>
  );
}
