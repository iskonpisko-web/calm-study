import type { AppState, Material, Settings } from "@/types";

const KEY = "calm-study:v1";

export const DEFAULT_SETTINGS: Settings = {
  font: "atkinson",
  size: 18,
  line: 1.7,
  letter: 0.01,
  para: 1.1,
  warm: false,
  contrast: false,
  ruler: false,
  declutter: false,
  reduceMotion: false,
  level: "standard",
  voice: "",
  rate: 1,
};

export const INITIAL_STATE: AppState = {
  settings: DEFAULT_SETTINGS,
  materials: [],
  activeId: null,
  decks: [],
  checkIn: null,
  override: {},
  log: [],
  tasks: [],
  goalMinutes: 25,
  timer: null,
};

let state = INITIAL_STATE;
let loaded = false;
const listeners = new Set<() => void>();

export function parseState(raw: string | null): AppState {
  try {
    const data = JSON.parse(raw ?? "null");
    if (!data || typeof data !== "object") return INITIAL_STATE;
    const list = <T,>(value: unknown): T[] => (Array.isArray(value) ? (value as T[]) : []);
    return {
      ...INITIAL_STATE,
      ...data,
      settings: { ...DEFAULT_SETTINGS, ...data.settings },
      materials: list(data.materials),
      decks: list(data.decks),
      log: list(data.log),
      tasks: list(data.tasks),
      override: data.override ?? {},
    };
  } catch {
    return INITIAL_STATE;
  }
}

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    state = parseState(localStorage.getItem(KEY));
  } catch {
    state = INITIAL_STATE;
  }
}

export const getState = () => {
  load();
  return state;
};
export const getServerState = () => INITIAL_STATE;

export let saveFailed = false;

export function update(change: (current: AppState) => Partial<AppState>) {
  load();
  state = { ...state, ...change(state) };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    saveFailed = false;
  } catch {
    saveFailed = true;
  }
  listeners.forEach((l) => l());
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    state = parseState(e.newValue);
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export const activeMaterial = (s: AppState): Material | null =>
  s.materials.find((m) => m.id === s.activeId) ?? s.materials[0] ?? null;

export function addMaterial(material: Material) {
  // Newest first and capped, so large uploads cannot fill the browser quota.
  update((s) => ({
    materials: [material, ...s.materials.filter((m) => m.id !== material.id)].slice(0, 12),
    activeId: material.id,
  }));
}
