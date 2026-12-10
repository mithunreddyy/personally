# /cv recruiter summary Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Turn `/cv` into a ~2 phone-screen recruiter summary with job details folded in native `<details>`.

**Architecture:** Same route and `src/features/cv/` folder. `CvView` composes four panels; the Band carries the
role line and the two primary actions. Unused CV pieces and their CSS are deleted, not hidden.

**Tech Stack:** React 19, Tailwind v4 tokens, plain CSS in `src/styles/cv.css`, Node test runner smoke test.

**Spec:** `docs/superpowers/specs/2026-12-11-cv-summary-design.md`

## Global Constraints

- No new content; every string comes from `content/` via `src/constants.ts`.
- No new colours; panels keep `tone-*` classes from `palette.ts`.
- `cv.md`, the PDF and the JSON-LD stay unchanged.
- Tap targets at least 44px; visible focus ring on every `<summary>`.

## Review Focus

- Print with jobs folded: every bullet must print (`beforeprint` opens all `<details>`).
- A job with no highlights: row renders without a disclosure, no empty `<details>`.
- No JavaScript (prerendered HTML): bullets present in `dist/cv.html`, first job open.
- Light theme: summary text and chevron keep panel-ink contrast.
- 320px wide: action row wraps, nothing overflows.

---

### Task 1: Summary layout

**Files:**
- Modify: `src/features/cv/CvView.tsx`, `src/features/cv/CvProfile.tsx`, `src/features/cv/CvSections.tsx`, `src/styles/cv.css`
- Delete: `src/features/cv/ExperienceTile.tsx`
- Test: `build/scripts/smoke.test.mjs`

**Interfaces:**
- `CvProfile()`: headline, intro, one line of `/work/*` links.
- `ExperienceSection({ experiences })`: `<ul class="cv-jobs">`, each job a `<details>` (first `open`) or a plain row when `highlights` is empty.
- `StackSection()`: visible `<dl class="cv-stack">` of `STACK_GROUPS`, link to `/stack`.
- `EntrySections({ sections })`: plain rows, no cells.

- [ ] **Step 1: Write the failing test** in `smoke.test.mjs`: `cv summary`: `dist/cv.html` contains every HSBC highlight string, has `<details` with `open` on the first job, and has no `class="runs`.
- [ ] **Step 2: Run** `npm run build && npm test`. Expected: `cv summary` FAILS (no `<details`).
- [ ] **Step 3: Implement** the four components and CSS; delete `CareerRuns`, `ExperienceTile`, `ProjectsSection`, `ProjectCell`, the spotlight in `StackSection`, the jump chips, and their CSS (`.pf-*` except kept, `.xt*`, `.runs*`, `.cv-project*`, `.cv-contact`, `.pf-links`).
- [ ] **Step 4: Run** `npm run lint && npm run build && npm test`. Expected: all pass.
- [ ] **Step 5: Measure** at 390/768/1440 in both themes: `/cv` ≤ 2.2 screens at 390, ≤ 1.6 at 1440, no overflow; Tab to a summary shows a ring; Enter toggles it.
- [ ] **Step 6: Commit** `feat(cv): recruiter summary with folded job details`.
