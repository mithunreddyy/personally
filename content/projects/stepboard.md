---
date: "2026-11-30"
title: "stepboard"
summary: "A workflow board that runs on your own computer."
short: "Local workflow board"
tech:
  - "TypeScript"
  - "Node.js"
  - "node:sqlite"
  - "React"
  - "React Flow"
  - "Vite"
  - "Playwright"
link: "https://github.com/mithunreddyy/stepboard"
logo: "projects/stepboard.svg"
media: "projects/stepboard.png"
mediaAlt: "The Feedback triage workflow after a run. The trigger, AI router and draft reply steps are done, the approval step is waiting, and the branch that was not taken is dashed and marked skipped."
mediaSize: "2040 x 1140"
facts:
  - "Runs on | Your own computer, with Node 26. One person per install"
  - "AI models | Ollama on your machine by default. OpenRouter, Groq, Gemini, OpenAI or any OpenAI-compatible service with your own key"
  - "Status | No licence chosen yet"
---

Wire steps on a canvas, run them, and watch which paths the run took. Steps can run code, call HTTP APIs, ask an AI model, wait for your approval, or fan out over a list. AI steps use Ollama on your machine by default, so they cost nothing per call.

## How it works

- Paths you can see: when a step finishes, each outgoing wire gets a live token if its branch was chosen and a dead one otherwise. A step whose inputs are all dead is skipped and passes the dead tokens on, so a join after a condition runs once. After a run, solid wires show where control flowed and dashed wires the paths not taken.
- Slowest path first: StepBoard learns how long each step takes and starts the longest remaining chain first. A step whose result is cached goes before everything else.
- Run again from one step: edit a step, open an old run and re-run from there. Results the edit can't affect are reused, and a step that always gives the same answer for the same input is cached, so it doesn't run twice.
- One queue for the model: model calls from every run wait in one queue, and runs you started go ahead of scheduled ones.

## What I built

- Fourteen step types: code, transforms, conditions, HTTP requests, AI prompts and routers, reading fields out of a file, approvals, delays, memory between runs, new-item filters, fan-out over a list and outputs.
- The Composer: describe a workflow in plain words and it drafts one, checks it, test-runs it on its own sample input when no step has side effects, and sends the problems back to the model before opening the draft.
- AI output in a fixed shape: an AI Prompt step can declare a JSON Schema. An answer that doesn't fit is asked for again, up to twice, with the problems added to the prompt, and then the step fails and lists them.
- Triggers: schedules, a watched folder, a changed page, and another workflow's failure.
- Keys and backups: API keys are stored encrypted, and the board only ever gets their last four characters back. The database and uploaded files are copied to a backup folder once a day, keeping seven.
- A server with no runtime dependencies: it runs on Node's built-in TypeScript support and `node:sqlite`. Its tests use a mock model, so they need no Ollama and no API key, and browser tests check every page at 375 and 1280px for overflow and small tap targets.

## What it doesn't do

- It is for one person on one machine. There are no logins, so it shouldn't go on a public server, and there is no Docker image.
- There are no third-party app connectors or OAuth. HTTP steps cover APIs you can call with a URL and headers.
- Small local models make mistakes, so a draft from the Composer needs reading before you rely on it.
- It is designed for a desktop. It works on a phone, but editing a large graph there is cramped.
