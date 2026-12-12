"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Accessibility, BookOpen, CalendarDays, ChartNoAxesColumn, CircleHelp, HeartPulse,
  House, Layers, Menu, MessagesSquare, Timer, Type, X,
} from "lucide-react";
import { cx } from "@/components/ui";
import { usePlan } from "@/hooks/use-plan";
import { useHydrated, useStore } from "@/hooks/use-store";
import { isFresh } from "@/lib/session/engine";
import { DEFAULT_SETTINGS, saveFailed, update } from "@/lib/storage/store";
import { LEVEL_LABEL } from "@/types";
import { TimerWatch } from "./timer-watch";

const NAV = [
  { href: "/dashboard", label: "Today", icon: House },
  { href: "/checkin", label: "Check-in", icon: HeartPulse },
  { href: "/study", label: "Study", icon: BookOpen },
  { href: "/tutor", label: "Tutor", icon: MessagesSquare },
  { href: "/flashcards", label: "Flashcards", icon: Layers },
  { href: "/quizzes", label: "Quizzes", icon: CircleHelp },
  { href: "/focus", label: "Focus timer", icon: Timer },
  { href: "/planner", label: "Planner", icon: CalendarDays },
  { href: "/progress", label: "Progress", icon: ChartNoAxesColumn },
  { href: "/settings", label: "Accessibility", icon: Accessibility },
];

const PACE_NAME = { gentle: "Gentle pace", steady: "Steady pace", stretch: "Stretch pace" };

export function AppShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const state = useStore();
  const hydrated = useHydrated();
  const plan = usePlan();
  const checked = isFresh(state.checkIn);
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState("");
  const main = useRef<HTMLElement>(null);
  const lastPath = useRef(path);
  const dyslexia = state.settings.font === "opendyslexic";

  // Moving focus after navigation tells screen reader users that the page changed.
  useEffect(() => {
    if (lastPath.current === path) return;
    lastPath.current = path;
    main.current?.focus();
  }, [path]);

  const toggleDyslexia = () =>
    update((s) => ({
      settings: dyslexia
        ? { ...s.settings, font: DEFAULT_SETTINGS.font, size: DEFAULT_SETTINGS.size, line: DEFAULT_SETTINGS.line, letter: DEFAULT_SETTINGS.letter, para: DEFAULT_SETTINGS.para, warm: false }
        : { ...s.settings, font: "opendyslexic", size: 20, line: 2, letter: 0.05, para: 1.6, warm: true, contrast: false },
    }));

  const links = (
    <ul className="flex flex-col gap-1">
      {NAV.map(({ href, label, icon: Icon }) => (
        <li key={href}>
          <Link
            href={href}
            onClick={() => setOpen(false)}
            aria-current={path === href ? "page" : undefined}
            className={cx("flex min-h-11 items-center gap-3 rounded-field px-3 hover:bg-wash", path === href && "bg-wash font-semibold text-deep")}
          >
            <Icon aria-hidden className="size-5" />
            {label}
          </Link>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="lg:grid lg:grid-cols-[15rem_1fr]">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-deep focus:px-4 focus:py-2 focus:text-on-deep">
        Skip to content
      </a>

      <aside className="hidden border-r border-line bg-surface p-4 lg:sticky lg:top-0 lg:block lg:h-dvh lg:overflow-y-auto">
        <Link href="/" className="mb-6 block px-3 text-xl font-bold text-deep">Calm Study</Link>
        <nav aria-label="Main">{links}</nav>
      </aside>

      <div className="min-w-0">
        <div className="sticky top-0 z-20 border-b border-line bg-surface">
          <div className="flex flex-wrap items-center gap-2 px-4 py-2 sm:px-6">
            <button
              type="button"
              className="-ml-2 grid size-11 place-items-center rounded-full lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-nav"
              onClick={() => setOpen(!open)}
            >
              {open ? <X aria-hidden /> : <Menu aria-hidden />}
              <span className="sr-only">Menu</span>
            </button>
            <p className="order-last w-full min-w-0 text-sm sm:order-none sm:w-auto sm:flex-1" role="status">
              {hydrated && (
                <>
                  <strong className={cx("mr-2 rounded-full px-3 py-1", plan.pace === "gentle" ? "bg-mint-wash" : "bg-wash")}>
                    {checked ? PACE_NAME[plan.pace] : "No check-in yet"}
                  </strong>
                  <span className="text-slate">
                    {plan.minutes} min · {LEVEL_LABEL[plan.level]} · {plan.questions} questions
                  </span>{" "}
                  <Link href="/checkin" className="inline-block py-1 font-medium text-deep underline">
                    {checked ? "Change" : "Check in"}
                  </Link>
                </>
              )}
            </p>
            <TimerWatch onDone={setDone} showLink={path !== "/focus"} />
            <button
              type="button"
              aria-pressed={dyslexia}
              onClick={toggleDyslexia}
              className="ml-auto flex min-h-11 items-center gap-2 rounded-full border border-control px-4 text-sm font-medium aria-pressed:border-deep aria-pressed:bg-deep aria-pressed:text-on-deep"
            >
              <Type aria-hidden className="size-4" /> Dyslexia mode
            </button>
          </div>
          {open && (
            <nav id="mobile-nav" aria-label="Main" className="max-h-[70dvh] overflow-y-auto border-t border-line p-3 lg:hidden">
              {links}
            </nav>
          )}
        </div>
        <div role="status">
          {done && (
            <p className="flex flex-wrap items-center justify-between gap-2 bg-mint-wash px-6 py-2">
              {done}
              <button type="button" className="min-h-11 font-medium underline" onClick={() => setDone("")}>Dismiss</button>
            </p>
          )}
        </div>
        {hydrated && saveFailed && (
          <p role="alert" className="bg-peach-wash px-6 py-2 text-sm">
            This browser is not saving data (storage full or blocked). Your work lasts until you close the tab.
          </p>
        )}
        <main id="main" ref={main} tabIndex={-1} className="mx-auto w-full max-w-5xl px-4 py-6 outline-none sm:px-6 sm:py-8">
          {hydrated ? children : <p className="text-slate">Getting your study space ready…</p>}
        </main>
      </div>
    </div>
  );
}
