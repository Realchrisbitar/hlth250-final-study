# HLTH 250 final: study repo

Everything from the Emory HLTH 250 (Foundations of Global Health, Fall 2026) Canvas course, set up for the final: the final-exam review decks, every module page, readings, class transcripts, past quiz questions, a topic map, a question bank and a study plan. A built-in tutor teaches you one question at a time and tracks your progress.

**Exam:** Tue Dec 15, 2026, 8:00 to 10:30 am, White Hall 208, in person. Worth 30% of the grade. Closed notes. Modules 4 to 13 only. Mostly multiple choice, true/false, matching and fill in the blank, plus about three short written answers. Every hint the teaching team gave: `EXAM-CUES.md`.

## Start here: Google Antigravity

1. Clone the repo. In Antigravity, open the agent and say: "Clone `https://github.com/Realchrisbitar/hlth250-final-study.git` and open it." Or run `git clone https://github.com/Realchrisbitar/hlth250-final-study.git` in a terminal and open the folder. Clone instead of Download ZIP: a clone gets updates, a ZIP does not. You need access to the private repo first (ask the repo owner).
2. Tell the agent: **"Follow PROJECT-INSTRUCTIONS.md. Start my study plan."** `AGENTS.md` and `GEMINI.md` point it there automatically and tell it to pull the latest material at the start of every session.
3. Answer one question at a time. Your progress is saved in `tutor/progress.md` on your computer.

## Other ways to use it

- **Claude Code:** clone, open the folder, type `/hlth250-tutor`.
- **Claude Cowork (desktop app):** give it the cloned folder and say "Follow PROJECT-INSTRUCTIONS.md. Start my study plan."
- **claude.ai or Gemini web chat:** paste the part of `PROJECT-INSTRUCTIONS.md` below its line into the project or Gem instructions, add `EXAM-CUES.md` and the `core/` folder as knowledge, then type "start my study plan". Chat cannot save files: type `save progress` at the end and paste the block into your next chat.

## What to say to the tutor

| Say | What happens |
|---|---|
| `start my study plan` | Runs the next block of the plan |
| `teach M04.2` | Learn one concept by answering questions |
| `quiz 15` | 15 multiple-choice questions, one at a time |
| `quiz 10 M06` | 10 questions on one module |
| `drill short` | Short-answer practice, graded out of 10 |
| `mock` | A full mock final |
| `progress` | Your skill map |
| `just tell me` | Skip the questioning on one item |

## What's in the repo

| Folder | What |
|---|---|
| `EXAM-CUES.md` | Exam facts and quoted hints from Canvas, with links |
| `core/` | Topic map, study plan, MC bank (`items.json`), short-answer drills |
| `canvas/files/` | Course files: final and midterm review decks (originals plus text) |
| `canvas/pages/` | Every module page (READ / VIEW / DO lists), syllabus, policies |
| `canvas/quizzes/` | Past module quizzes with answers, where Canvas shows them |
| `canvas/announcements/`, `canvas/discussions/`, `canvas/assignments/` | The rest of Canvas as text |
| `readings/` | Linked readings (originals plus text) |
| `transcripts/` | Class session and guest-lecture transcripts |
| `canvas/COVERAGE.md` | Every Canvas item and where it went, or why it is missing |
| `tutor/progress.md` | Your progress, empty to start |

## Notes

- This repo is private. Course recordings, slides and readings are for students enrolled in the class only (Canvas "Course recordings" page). Don't share them.
- The textbook is not in the repo. The tutor teaches from the review decks, module pages, readings and transcripts.
