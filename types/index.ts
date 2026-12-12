export const LEVELS = ["very-simple", "simple", "standard", "advanced"] as const;
export type Level = (typeof LEVELS)[number];
export const LEVEL_LABEL: Record<Level, string> = {
  "very-simple": "Very simple",
  simple: "Simple",
  standard: "Standard",
  advanced: "Advanced",
};

export const ADAPT_MODES = ["simplify", "explain", "summarize", "keypoints", "notes", "translate"] as const;
export type AdaptMode = (typeof ADAPT_MODES)[number];
export const MODE_LABEL: Record<AdaptMode, string> = {
  simplify: "Simplify language",
  explain: "Explain hard concepts",
  summarize: "Summarize",
  keypoints: "Key points",
  notes: "Study notes",
  translate: "Translate",
};

export const LANGUAGES = [
  { code: "es", label: "Spanish" },
  { code: "ru", label: "Russian" },
  { code: "kk", label: "Kazakh" },
  { code: "zh", label: "Chinese" },
  { code: "hi", label: "Hindi" },
  { code: "ar", label: "Arabic" },
  { code: "fr", label: "French" },
  { code: "pt", label: "Portuguese" },
] as const;

export type Engine = "demo" | "on-device" | "claude" | "gemini";

export interface Section {
  heading: string;
  paragraphs: string[];
  bullets: string[];
}

export interface AdaptedDoc {
  sections: Section[];
  keywords: string[];
  definitions: { term: string; meaning: string }[];
  engine: Engine;
  lang: string;
}

export interface Material {
  id: string;
  title: string;
  source: "demo" | "text" | "pdf" | "image" | "url";
  original: string;
  createdAt: number;
  demoKey?: "biology" | "history";
  adaptations: Record<string, AdaptedDoc>;
}

export interface Question {
  id: string;
  type: "choice" | "truefalse" | "short";
  prompt: string;
  options: string[];
  answer: string;
  accept?: string[];
  explanation: string;
  hard?: boolean;
}

export interface Card {
  id: string;
  front: string;
  back: string;
  example?: string;
  status: "new" | "learned" | "review";
}

export interface Deck {
  materialId: string;
  engine: Engine;
  cards: Card[];
}

export const MOODS = ["great", "good", "okay", "overwhelmed", "stressed"] as const;
export const ENERGIES = ["very-low", "low", "medium", "high"] as const;
export const STRESSES = ["none", "little", "moderate", "very"] as const;
export type Mood = (typeof MOODS)[number];
export type Energy = (typeof ENERGIES)[number];
export type Stress = (typeof STRESSES)[number];

export interface CheckIn {
  mood: Mood;
  energy: Energy;
  stress: Stress;
  at: number;
}

export type Pace = "gentle" | "steady" | "stretch";

export interface SessionPlan {
  pace: Pace;
  minutes: number;
  breakMinutes: number;
  level: Level;
  questions: number;
  format: "one-idea" | "sections" | "deep";
  headline: string;
  nextStep: string;
  reasons: string[];
}

export interface Settings {
  font: "atkinson" | "opendyslexic" | "arial" | "verdana";
  size: number;
  line: number;
  letter: number;
  para: number;
  warm: boolean;
  contrast: boolean;
  ruler: boolean;
  declutter: boolean;
  reduceMotion: boolean;
  level: Level;
  voice: string;
  rate: number;
}

export interface LogEntry {
  at: number;
  kind: "focus" | "quiz" | "cards";
  minutes: number;
  topic: string;
  score?: number;
  total?: number;
  pace?: Pace;
  sample?: boolean;
}

export interface Task {
  id: string;
  subject: string;
  topic: string;
  due: string;
  minutes: number;
  priority: "low" | "medium" | "high";
  done: boolean;
}

export interface TimerState {
  phase: "focus" | "short" | "long" | "custom";
  seconds: number;
  endsAt: number | null;
  left: number;
}

export interface AppState {
  settings: Settings;
  materials: Material[];
  activeId: string | null;
  decks: Deck[];
  checkIn: CheckIn | null;
  override: Partial<Pick<SessionPlan, "minutes" | "level" | "questions">>;
  log: LogEntry[];
  tasks: Task[];
  goalMinutes: number;
  timer: TimerState | null;
}
