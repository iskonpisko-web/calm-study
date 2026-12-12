"use client";
import { useEffect, useState } from "react";
import type { Provider } from "@/lib/ai/study";

let cached: Promise<Provider> | null = null;

export function useAiStatus(): Provider {
  const [provider, setProvider] = useState<Provider>(null);
  useEffect(() => {
    cached ??= fetch("/api/ai")
      .then((r) => r.json())
      .then((j) => j.provider as Provider)
      .catch(() => {
        cached = null;
        return null;
      });
    cached.then(setProvider);
  }, []);
  return provider;
}
