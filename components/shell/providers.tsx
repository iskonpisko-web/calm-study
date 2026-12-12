"use client";
import { useEffect, type ReactNode } from "react";
import { domAnimation, LazyMotion, MotionConfig } from "motion/react";
import { useStore } from "@/hooks/use-store";

const FONTS = {
  atkinson: "var(--font-atkinson), Arial, sans-serif",
  opendyslexic: "OpenDyslexic, var(--font-atkinson), sans-serif",
  arial: "Arial, Helvetica, sans-serif",
  verdana: "Verdana, Geneva, sans-serif",
};

export function Providers({ children }: { children: ReactNode }) {
  const { settings } = useStore();

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.warm = String(settings.warm && !settings.contrast);
    root.dataset.contrast = String(settings.contrast);
    root.dataset.motion = settings.reduceMotion ? "reduce" : "";
    root.style.setProperty("--read-font", FONTS[settings.font] ?? FONTS.atkinson);
    root.style.setProperty("--read-size", `${settings.size / 16}rem`);
    root.style.setProperty("--read-line", String(settings.line));
    root.style.setProperty("--read-letter", `${settings.letter}em`);
    root.style.setProperty("--read-word", `${settings.letter * 3}em`);
    root.style.setProperty("--read-para", `${settings.para}em`);
  }, [settings]);

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion={settings.reduceMotion ? "always" : "user"}>{children}</MotionConfig>
    </LazyMotion>
  );
}
