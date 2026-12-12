# Calm Study

**Study at your pace. Learn without pressure.**

**Live demo:** https://calm-study-three.vercel.app (no API key, so it runs in demo mode)

A study app for students with dyslexia, ADHD, English as a second language, exam stress or trouble getting organised. One loop: upload → adapt → learn → quiz → check in → adjust.

Unlike traditional study tools, Calm Study adapts both what students learn and how they learn, based on their accessibility needs and current study state.

Built for Ryze Hacks 2026. It is a study tool, not a medical or mental health tool.

## Run it

Needs Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000 and press **Try the demo student**. No API key is needed.

```bash
npm test
npm run typecheck
npm run lint
npm run build
npm start
```

## Live AI (optional)

Copy `env.example` to `.env.local`, add one key and restart. `.env.local` is git-ignored.

| Variable | Meaning |
|---|---|
| `GEMINI_API_KEY` | Google Gemini (has a free tier) |
| `ANTHROPIC_API_KEY` | Anthropic Claude (paid) |
| `AI_PROVIDER` | `anthropic`, `gemini` or `demo`. Empty: Claude if its key exists, else Gemini |
| `GEMINI_MODEL`, `ANTHROPIC_MODEL` | Override the model |

What answers depends on what is available, and the screen always says which:

1. **Demo content** – hand-written material for the two sample topics (photosynthesis, Silk Road). Not AI.
2. **Live AI** – your own material, when a key is set.
3. **On-device rules** – your own material without a key, or when the AI call fails. Basic, not AI. Translation of your own text needs a key.

## Features

- Input: paste text, PDF, photo of text (English OCR), text file, web page link
- Adaptation: simpler language, hard concepts, summary, key points, study notes, translation, four reading levels
- Reading: fonts including OpenDyslexic, size and spacing, warm and high-contrast themes, focus line, one idea at a time, read aloud with sentence highlighting
- Tutor with direct answers or Socratic questions
- Flashcards, quizzes with supportive feedback, focus timer, planner, progress with a forgiving streak
- 30-second check-in that resizes the session; you can always override it

## Architecture

```
app/            pages (App Router) and two route handlers
  api/ai        Zod validation, rate limit, provider call
  api/fetch-url page reader with private-address (SSRF) protection
lib/session     check-in → session plan (pure functions, unit tested)
lib/ai          prompts, output schemas, Claude and Gemini providers, fallbacks
lib/adaptation  on-device rules
lib/demo        hand-written sample topics
lib/storage     one store in localStorage
lib/extract     PDF and OCR, in the browser
```

- **One source of truth for pace.** `buildPlan` turns a check-in into minutes, break length, reading level, question count and one-idea mode. Every page reads that plan, so a check-in changes the whole app.
- **Replaceable AI provider.** A provider is one `generate(prompt, schema)` method (`lib/ai/provider.ts`). Keys stay on the server.
- **Private by default.** No accounts and no database. Study data stays in the browser. Files are read in the browser; OCR downloads its language data from a CDN. With a key set, the text you adapt or ask about is sent to that AI provider.

## Tools, APIs and models

Next.js 16, React 19, TypeScript, Tailwind CSS 4, Motion, Lucide, Zod, unpdf, tesseract.js, OpenDyslexic (Fontsource), Lexend and Atkinson Hyperlegible Next (Google Fonts), Web Speech API, Vitest.

AI in the product: Claude (`claude-opus-5-5`) or Gemini (`gemini-4-hydrogen`), both optional.

AI used to build it: Claude Code (code, demo content, documentation).

## More

- [Demo script](docs/demo-script.md)
- [What was checked](docs/checklist.md)
- [Known limitations and next steps](docs/limitations.md)
