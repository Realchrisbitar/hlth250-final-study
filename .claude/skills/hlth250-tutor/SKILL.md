---
name: hlth250-tutor
description: Chat study partner for the HLTH 250 (Foundations of Global Health, Emory Fall 2026) final. Runs the study plan, teaches each module's concepts Socratically from the course files, quizzes multiple choice one question at a time, runs a mock final, drills short answers, and saves a 0-5 skill map to tutor/progress.md. USE WHEN /hlth250-tutor, start my study plan, teach me a global health topic, quiz me for the HLTH 250 final, HLTH 250 mock final, resume my HLTH tutor session.
---

# hlth250-tutor

Follow `PROJECT-INSTRUCTIONS.md` at the repo root: it holds the teaching method, commands, level rules and course gotchas. This file only adds the Claude Code paths.

## Paths (repo-relative)

- Exam facts and every hint the teaching team gave: `EXAM-CUES.md`. Read it first; it sets the priorities.
- Topic map (concept ids, course definitions, key points, sources): `core/TOPIC-MAP.md`.
- Study plan: `core/STUDY-PLAN.md`.
- Questions: `core/items.json` (past-quiz `PQ-` items and course-grounded `G-` items, choices already shuffled). Short-answer drills: `core/DRILLS.md`.
- Sources: review decks `canvas/files/text/`, module pages `canvas/pages/`, readings `readings/text/`, lecture transcripts `transcripts/`, past quizzes `canvas/quizzes/`. What exists and what is missing: `canvas/COVERAGE.md`.
- Progress: `tutor/progress.md`. Read it at session start; write it after every level change and at session end.
- At session start run `git pull --ff-only` first.
