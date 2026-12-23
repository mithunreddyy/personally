---
figure: "54%"
figureNote: "fewer tokens than Claude Code alone, on 35 real tool outputs"
date: "2026-11-10"
featured: true
title: "sieve"
summary: "Keeps large tool output out of an AI coding agent's context."
short: "54% fewer tokens"
outcome: "Replayed on 35 real tool outputs, the agent read 54% fewer tokens than with Claude Code alone and lost no fact Claude Code kept. In live sessions the saving in dollars was small: 8.3% on tuned tasks, 2.1% on unseen ones."
tech:
  - "TypeScript"
  - "Bun"
  - "Go"
  - "SQLite FTS5"
  - "Tree-sitter"
  - "MCP"
link: "https://github.com/mithunreddyy/sieve"
mark: "sieve-hex-white.svg"
media: "projects/sieve.mp4"
poster: "projects/sieve-poster.webp"
mediaAlt: "Sieve's one-minute film: a tool output archived and answered with a short receipt, the measured results, secret masking, Guard blocking a risky command, and the local dashboard."
mediaSize: "1920 x 1080"
facts:
  - "Works with | Claude Code, verified live. Six more agents in preview, and any MCP host gets the 11 tools"
  - "Runs on | macOS and Linux, on your machine. Not Windows"
  - "Status | Pre-release"
  - "Licence | Apache-2.0"
notes:
  - "Every figure is from sieve's README, measured on 15 December 2026 on an Apple M4 Pro, with the raw runs in packages/bench/results and packages/bench/live/results | https://github.com/mithunreddyy/sieve#results-measured-on-this-machine"
---

A coat check for tool output. When an AI coding agent runs a test suite or reads a long log, sieve keeps the whole output on your machine and hands the agent a short receipt: every error word for word, the repeats folded into a count, and a ticket. If the agent needs the rest, it hands the ticket back and gets the exact lines. Nothing leaves the machine.

## The problem

An agent like Claude Code reads everything its tools print. One test run of 3,000 lines came to 38,010 tokens, and 2,999 of those lines said PASS. Lines like that push the agent's instructions further back, get paid for again on every later reply, and when the context fills up, `/compact` summarises the conversation and the details go with it.

## How it works

- Archive first: Claude Code hands each tool result to a small Go hook, which passes it over a Unix socket to the daemon. The daemon masks secrets as `<secret:kind#1>` and stores the full text in SQLite under the hash of its bytes, before it summarises anything.
- A receipt back: the agent gets the errors verbatim, the repeats folded, and a ticket such as `s_q6krz4opguxq`. For that 3,000-line test run the receipt is two lines: the 2,999 passes counted, and the failure on line 1,501 in full.
- The exact bytes on request: `sieve_get` returns the whole output, or a range of lines, as it was printed.
- Fail open: if the daemon is off, busy or crashes, the original output passes through unchanged. A warm hook call takes 2.55 ms at the median.
- Cache-safe: a receipt depends on nothing but the output, so it never breaks the model's prompt cache.

## What I built

- Extractors that know the format: test runners (vitest, jest, pytest, go test, bun test, cargo, rspec, playwright) and linters (tsc, eslint, biome, ruff, mypy, rustc) keep every failure whole and count the passes. JSON, CSV and logs get their structure, their outliers and their repeated lines folded into templates.
- Smart reads: the first read of a large source file returns a Tree-sitter outline, a follow-up read returns the symbols asked for, and a re-read returns only what changed. On first reads of 12 real libraries in node_modules this used 89% fewer tokens and found all 12 target symbols.
- Compaction recovery: before `/compact`, sieve saves the session's goal, open errors, edited files, decisions and todos, and `sieve_resume` brings them back.
- Search: `sieve_search` mixes keyword, symbol and vector search over every output the agent has seen, every file it read and any docs you index. With an extra megabyte indexed it answers in 2.8 ms at the median, and 72 hostile queries crashed it 0 times.
- Guard and a sandbox: Guard checks shell commands, paths and URLs before they run and blocks or asks, keeping a hash-chained log of what it decided. `sieve_run` and `sieve_batch` run scripts under Seatbelt on macOS or a helper on Linux, with writes kept to the project and the network off unless you allow it.
- 11 MCP tools, so agents without hooks, such as Zed, Goose and Kiro, still get search, the sandbox, memory and resume.

## Results

- Tokens, 35 real outputs replayed | 54% fewer than Claude Code alone
- Tokens, outputs over 30 KB | 72% fewer
- Facts lost that Claude Code kept | 0
- Cost, 6 tuned tasks, live | 8.3% lower
- Cost, 10 unseen tasks, live | 2.1% lower, inside the noise
- Answers correct, both arms | 80 of 80
- Hook call, warm, median | 2.55 ms

The live runs were real `claude -p` sessions on Haiku with Claude Code 2.1.335, five paired runs per task, $0.43 in all. That version already trims outputs over about 20 KB itself, so a two-turn task leaves less to save, and an extra lookup turn sometimes cost more than the receipt saved: one refactor task cost 18.9% more. On unseen tasks the 95% interval runs from 4.9% worse to 9.2% better, so the fair claim is a small saving. A noisy build task saved 47.7%. The token figures come from replaying the captured outputs offline [1].

## What it doesn't do

- On short tasks it saves little. Newer Claude Code versions already cut long replies, and on two-turn tasks sieve's saving was small or, when the agent made an extra call, negative.
- Only Claude Code has been run live. The adapters for Gemini CLI, Qwen Code, OpenCode, Cursor, Codex CLI and Copilot CLI pass fuzz tests but are previews, and most of those agents only allow a hint or a block before a tool runs, not replacing its output after.
- Windows isn't supported. On Linux, the last CI run on 11 December passed the tests and the sandbox job; the no-network job failed one intermittent benchmark check.
- The 30-turn result, 73.5% fewer tokens with full recall after compaction, is measured against a simulated Claude Code, not live multi-hour sessions. Treat it as a modelled bound.
