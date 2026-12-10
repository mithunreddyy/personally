# /cv as a recruiter summary

## Why

The About tile on home opens `/cv`. A recruiter on a phone should get role, years, employers and stack in about
20 seconds, with the PDF one tap away. Today the page is 7.8 phone screens (5.1 tablet, 4.1 desktop), mostly
from layout: 15 boxed bullets, four full-size contact cards, a Career list that repeats Experience, a stack icon
grid and project cards that repeat `/stack` and home.

## Goals

- About 2 phone screens (390 x 844), about 1.5 at 1440 wide.
- Everything a recruiter scans for is visible without a tap: name, current role and employer, years, the
  intro paragraph, every employer with role and dates, the stack as words, education and certification.
- PDF download and email are the first two controls on the page.

## Non-goals

- No new content. Every line comes from `content/` as it is today.
- No change to `cv.md`, the downloadable PDF, or the JSON-LD.
- The site-wide phone pass (project pages, home on tablet) is the next piece of work, not this one.

## Approaches

- **A. Summary on top, job details folded (picked).** Bullets sit in a native `<details>` under each job, so
  they stay in the HTML for search, Ctrl-F and print.
- B. Summary only, details in the PDF. Shorter (about 1.3 screens) but the page stops being a record.
- C. Tabs. Short, but hides content behind controls and adds code for a template look.

## Design

Top to bottom, inside the existing Band and panel styles (tones from `palette.ts`, no new colours):

1. **Band**: name, `Data Engineer at HSBC · 5 years` (years from `since`, as CvProfile computes it today),
   then two buttons: Download CV PDF, Email (copy). GitHub and LinkedIn as small text links on the same row.
   The "Updated" date stays as a small line. The on-page jump chips go: a 2-screen page does not need them.
2. **Profile panel**: the `headline` and `intro` from `profile.md`. Nothing else.
3. **Experience panel**: one row per job: company, role, years, location. Each row is a `<details>`; tapping
   it opens that job's bullets as a plain list (no boxes). The current job (first in the list) starts open.
4. **Stack panel**: the 8 groups from `skills.md` as text rows, `Data Engineering: BigQuery, dbt, PySpark,
   Databricks`. A link to `/stack` for the icon view.
5. **Side projects**: one line of links to the four `/work/*` pages.
6. **Education and Certifications**: one line each, as today but without the cell boxes.

Removed from `/cv`: the Career list, the years-at-a-glance run grid, the four contact cards, the live stack
sweep, the project cards, the second "33 tools in 8 groups".

## Calls made (veto any)

- Stack shown as all 33 names in their groups, not a hand-picked top 10, so nothing is chosen for you.
- The run grid goes. The job rows already carry the years, and it costs about 150px on a phone.
- Print opens every `<details>` before printing (`beforeprint`), so a printed page keeps all bullets.

## Left to the builder

- Exact spacing and type steps for the phone register, within the existing tokens.
- Desktop arrangement (for example profile and experience side by side) as long as it stays near 1.5 screens.
- Deleting components that end up unused (`CareerRuns`, `ExperienceTile` boxes, CV `ProjectCell`) and their CSS.

## Done when

- `/cv` measures at or under about 2.2 screens at 390 wide and 1.6 at 1440, with no horizontal overflow.
- Every job bullet is still in the prerendered `dist/cv.html`.
- Each `<details>` opens with Enter and Space and shows a visible focus ring, in dark and light.
- `npm run lint`, `npm run build` and `npm test` pass.
