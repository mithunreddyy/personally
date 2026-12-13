---
title: "StepBoard"
project: "stepboard"
summary: "A local workflow engine with 14 step types and a plain-language editor."
---

- Scheduled the longest path first, cached results for partial reruns and built a replay view showing which branches ran.
- Built a composer that uses a local model to draft, check and repair workflows. Validated AI output against a schema, retried failures and capped tokens per run.
- Added six trigger types, retries that respect service wait times, a priority queue for model calls and approvals that survive restarts.
- Encrypted secrets with AES-256-GCM, restricted access to localhost and isolated user code in workers with memory and time limits.
