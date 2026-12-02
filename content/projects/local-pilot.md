---
draft: true
date: "2026-08-01"
title: "local pilot"
summary: "Code completion for VS Code from a model on your own machine."
tech:
  - "Python"
  - "TypeScript"
  - "FastAPI"
  - "SQLite"
  - "CodeLlama"
link: "https://github.com/mithunreddyy/localpilot"
---

A VS Code extension that asks a model running on your own machine for code completions, so your code stays local.

## What I built

- A completion server: a FastAPI backend serves inline completions to a custom VS Code extension.
- Context from the code: completions use static analysis and the symbols extracted from the project as context.
