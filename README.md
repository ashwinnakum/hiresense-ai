# HireSense AI

**An HR dashboard that reads resumes, scores every candidate against a job, and shows the recruiter who to call first.**

Frontend-only prototype built with React, TypeScript and shadcn/ui.

> Live demo: _add your Vercel link here_

![Dashboard](docs/screenshots/dashboard.png)

| AI Match Studio (dark) | Candidate profile |
|---|---|
| ![AI Match Studio](docs/screenshots/ai-studio-dark.png) | ![Candidate profile](docs/screenshots/candidate-profile.png) |
| **Pipeline (drag and drop)** | **Candidates** |
| ![Pipeline](docs/screenshots/pipeline.png) | ![Candidates](docs/screenshots/candidates.png) |

---

## Features

| Screen | What it does |
|---|---|
| **Dashboard** | Open jobs, active candidates, interviews this week, average match · hiring funnel · candidates by source · ✨ AI top picks · upcoming interviews · pipeline per job |
| **Candidates** | Searchable, filterable, sortable table (state kept in the URL) · add candidate form with validation · move stage / delete |
| **Candidate profile** | Match Ring with score breakdown · matched and missing skills · compare against any job · timeline · notes · schedule interview · ✨ AI interview questions |
| **Jobs** | Job cards with stage distribution · create / edit form with validation · ✨ AI job-description generator |
| **Pipeline** | Kanban board (Applied → Hired) with drag and drop, keyboard support and a "Move to…" fallback |
| **AI Match Studio** | Paste a resume → the parser extracts name, contact, experience and skills → every open job is ranked with an explanation → add the candidate in one click |
| **Interviews** | Grouped by day, mark done / cancel with undo |
| **Settings** | Light / dark / system theme · reset or clear demo data |

Also: ⌘K command palette, dark mode, responsive down to 375px, loading / empty / error states, reduced-motion support.

## Tech stack

| Area | Choice | Why |
|---|---|---|
| Language | TypeScript (strict) | Catches bugs early; typed data model |
| Framework / build | React 19 + Vite | Fast dev server, small builds |
| UI | shadcn/ui (Radix primitives) | Accessible, professional components owned as source |
| Styling | Tailwind CSS (via shadcn) + CSS variables | One token system for light and dark |
| Routing | React Router | Lazy-loaded pages, URL state |
| State | React Context + `useReducer` | Predictable typed actions, no extra library |
| Persistence | localStorage (versioned key) | Data survives refresh, safe fallback |
| Forms | React Hook Form + Zod | Validation rules shared with TypeScript types |
| Tables | TanStack Table | Sorting, filtering, pagination |
| Charts | Recharts (shadcn Chart) | Funnel and donut charts |
| Drag and drop | dnd-kit | Accessible Kanban |
| Motion | motion + NumberFlow | Page transitions, staggered lists, animated scores |
| Dates | date-fns | "Tomorrow, 11:00" style formatting |

## How the AI works

All AI features are **rule-based and explainable** — pure TypeScript in [`src/lib/ai`](src/lib/ai).

**Match score** (`matchScore.ts`, 0–100):

```
score = required skills × 0.60
      + nice-to-have    × 0.15
      + experience fit  × 0.15
      + location fit    × 0.10
```

- Skills are compared case-insensitively with an alias map (`reactjs → React`, `node → Node.js`).
- Experience: 1.0 inside the job's range, minus 0.2 per year under, 0.1 per year over.
- Location: same city or remote role = 1.0, open to relocate = 0.6, otherwise 0.2.

**Resume parser** (`resumeParser.ts`): dictionary match over ~100 skills + aliases, regex for email and Indian phone numbers, "X years" or date ranges for experience, and the first short line as the name. It reports a confidence ("4 of 5 fields found") and the recruiter can correct fields before adding.

**Interview questions** (`questionGen.ts`): 2 questions that probe missing skills, 2 that go deeper on matched skills, 1 behavioural — from a bank of 55 skills.

**Job description** (`jdGenerator.ts`): template filled from the form, with wording based on seniority.

> In production, the parser and generators would call an LLM **through a backend**, so no API key is exposed in the browser. The logic is isolated in `src/lib/ai`, so that swap touches one folder.

## How AI tools were used to build this

- **Claude Code** was used for planning (feature priorities, data model, timeline), design direction (contrast-checked colour palette), scaffolding, and writing feature code in parallel.
- The production build was then checked in a real browser (Playwright): every route and deep link, the job and candidate forms (validation + save), scheduling, drag and drop, the AI Studio flow, the dark-mode toggle, 375px width and console errors. There is no automated test suite yet.

## Project structure

```
src/
  app/            router, 404
  components/
    ui/           shadcn components
    layout/       sidebar, topbar, ⌘K menu
    shared/       MatchRing, badges, AI button, page helpers, error boundary
  features/       dashboard, jobs, pipeline, candidates, ai-studio, interviews, settings
  lib/ai/         match score, resume parser, question + JD generators
  state/          Context, reducer, selector hooks
  data/           seed data, sample resumes, question bank
  types/          TypeScript interfaces
```

## Getting started

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build
```

Demo data is generated on first load (dates relative to today). Use **Settings → Reset demo data** to start again.

## Future improvements (with a backend)

- Auth and roles (Admin, Recruiter, Interviewer)
- PDF/DOCX resume upload with server-side parsing
- LLM-based matching and question generation through a backend proxy
- Email / WhatsApp notifications and Google Calendar sync
- Team comments, mentions and an activity feed
