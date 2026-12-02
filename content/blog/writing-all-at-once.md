---
title: "How diffusion language models write"
date: 2026-11-20
category: "AI"
excerpt: "Diffusion language models fill in a whole block of text over a few passes instead of writing one token at a time, which suits graphics chips better. How they work, what has shipped, and where they still fall short."
published: true
---

Most language models write one token (roughly a word, or part of one) at a time, and each choice depends on everything before it. They can't go back: if the third word was a poor choice, the rest of the answer has to work around it.

Diffusion language models borrow an idea from image generators and have started to appear in real products. They start from a block of placeholder tokens and fill it in over several passes, working on every position at once.

## The cost of one token at a time

The usual kind of model is called autoregressive: it feeds its own output back in as input, one step at a time. That's simple and it works very well. It also has a cost that grows with the length of the answer. A 2,000-token reply takes about twice as long as a 1,000-token one, because there are twice as many steps, and none of them can start before the one before it finishes.

Each step also uses the hardware poorly. To produce one token, the chip reads every one of the model's billions of weights from memory, does a small amount of maths with them, and starts again. Most of the time goes on moving weights rather than computing, so the work is bound by memory bandwidth.

## Filling in a block

A diffusion model starts with a block of placeholder tokens. In each step it looks at the whole block and replaces some placeholders with guesses, keeping the guesses it's confident about and leaving the rest for later steps.

```
step 1   [ ]   [ ]   [ ]   cat   [ ]   [ ]
step 2   the   [ ]   [ ]   cat   sat   [ ]
step 3   the   old   grey  cat   sat   down
```

The example is simplified, but it shows two properties.

Each step works on many tokens at once, so a passage needs far fewer passes through the model than it has tokens. More maths happens for every weight read from memory, which is the work graphics chips are built for.

Because the model sees the whole block on every step, a later step can replace an earlier word that no longer fits. An autoregressive model has no way to do that.

## What has shipped

Google DeepMind showed Gemini Diffusion at Google I/O in May 2025 as an experimental model. Its page describes its benchmark performance as "comparable to much larger models, whilst also being faster", and it's still offered as an experimental demo.

DiffusionGemma is the more practical release: an open model Google built on its Gemma 4 family and its Gemini Diffusion research. Google says it generates "up to 4x faster token output on dedicated GPUs", with more than 1,000 tokens a second on a single NVIDIA H100 and more than 700 on a GeForce RTX 5090. The reason Google gives is the one above: diffusion shifts the bottleneck from memory bandwidth to compute.

Outside Google, the startup Inception Labs sells diffusion language models under the name Mercury.

## Where autoregressive models still win

- The best autoregressive models are still ahead on the hardest reasoning tasks. The fast diffusion models are compared with smaller, cheaper models, not with the frontier.
- The model has to decide roughly how long a block is before it fills it in, which fits short, bounded jobs better than long open-ended writing.
- Fewer steps means faster output but rougher text, and every product has to pick a point on that trade.

So for now, diffusion suits jobs where speed matters more than the last few points of quality: autocomplete, code edits, quick drafts, and agents that make hundreds of small calls where each wait adds up.

## Sources

- [Gemini Diffusion](https://deepmind.google/models/gemini-diffusion/), Google DeepMind
- [DiffusionGemma: 4x faster text generation](https://blog.google/innovation-and-ai/technology/developers-tools/diffusion-gemma-faster-text-generation/), Google
