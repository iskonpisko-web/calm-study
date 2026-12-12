# What was checked (2026-12-12)

Automated: 34 unit tests, type check, lint, production build.

Checked by hand in a Chromium browser on the production build:

- [x] Demo student dashboard
- [x] Simplified text and dyslexia mode
- [x] Read aloud: highlight, pause, resume, stop
- [x] Quiz with supportive feedback
- [x] Check-in changes minutes, level, question count and one-idea mode; state survives reload
- [x] Timer counts down and logs a finished block
- [x] Tutor (direct and Socratic) in demo mode
- [x] Flashcards: flip, got it, see again, review-only view, shuffle
- [x] Planner: generate, validate, complete a task
- [x] Own pasted text, PDF upload, photo OCR
- [x] Page link reader, including refusal of private addresses
- [x] Progress page, high-contrast toggle
- [x] All routes at 375 px: no sideways scroll, controls named, no low-contrast text found by script
- [x] Keyboard: visible focus, mobile menu opens and follows a link

Not checked:

- [ ] Live Claude and Gemini calls (no API key was available)
- [ ] Screen readers
- [ ] Firefox, Safari and real phones
- [ ] A full WCAG 2.2 AA audit. The app aims for it but does not claim compliance.
