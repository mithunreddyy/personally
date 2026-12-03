---
title: "ChatGPT has no zero data retention. The API does."
date: 2026-12-03
category: "AI"
excerpt: "OpenAI offers zero data retention to eligible API customers. None of the pages I read offer it for a ChatGPT plan, and a 2025 court order showed what that gap means."
published: true
---

People say "ChatGPT has zero data retention" when they mean one of three different things. I read OpenAI's own pages to find out which of them is true. In what I read, zero data retention (ZDR) is something eligible API customers get. I found no ChatGPT plan that offers it.

## What ZDR promises

OpenAI's post on the feature says it gives eligible API customers a clear promise: OpenAI does not retain their prompts or model responses after a request is processed. The platform docs add a mechanical detail. With ZDR on, the `store` parameter on `/v1/responses` and `/v1/chat/completions` is always treated as false, even if a request sets it to true.

The same docs warn that endpoints and capabilities marked as not eligible may still store application state, even with ZDR enabled. I have not read that table in full, so check it before you assume a feature you use is covered.

## Who can get it

The docs say to contact OpenAI's sales team about eligibility. I found no public checklist. Every mention of ZDR in what I read is about the API. Pages that cover ChatGPT Enterprise, Business and Edu describe other controls: qualifying organizations can configure how long OpenAI retains business data, and that page lists ZDR only for the API platform.

## What ChatGPT plans get instead

Training and retention are separate questions, and the pages answer them separately.

- **Training.** OpenAI says it does not use data from ChatGPT Enterprise, Business, Edu, or the API for training by default. On personal Free, Plus and Pro accounts, data sharing is on by default, and you can turn off "Improve the model for everyone" and keep your history.
- **Feedback.** A thumbs-up or thumbs-down can change that. The help page says the entire conversation attached to the feedback may be used to train models.
- **Deletion.** After the court order below, OpenAI said deleted chats and Temporary Chats are removed from its systems within 30 days.

None of those is zero retention. Thirty days is a deletion schedule, and a schedule can be paused.

## The court order that paused it

In a lawsuit brought by The New York Times, a court ordered OpenAI to keep output logs it would normally delete. OpenAI's own account, dated 5 June 2025 and updated 22 October 2025, says who was covered:

- ChatGPT Free, Plus, Pro and Team users.
- API customers without a ZDR agreement.

Two groups were not: ChatGPT Enterprise and Edu customers, and API customers using ZDR endpoints under a ZDR amendment. OpenAI says its obligations under that order ended on 26 September 2025, though it keeps a limited set of April to September 2025 data under a legal hold.

That is the practical difference. A deleted chat on a consumer plan was kept for months because a court asked. The ZDR endpoints had nothing to hand over, because nothing was stored.

## What I would do with this

If the data is sensitive, a consumer ChatGPT plan is the wrong place for it, whatever the delete button says. If you need the promise that nothing is kept, you need the API with a ZDR agreement, and you need to read the endpoint table for the features you use. If your team uses ChatGPT Enterprise or Edu, read the retention settings your admin can set, and ask what they are today.

I read these pages on 3 December 2026. Policies change, parts of the pages were not readable by my tool, and I am not a lawyer. Treat this as a map of where to look.

## Sources

- [Our commitment to zero data retention](https://openai.com/index/our-commitment-to-zero-data-retention), OpenAI, 19 August 2026
- [Business data privacy, security, and compliance](https://openai.com/business-data/), OpenAI
- [Data controls in the OpenAI platform](https://developers.openai.com/api/docs/guides/your-data), OpenAI docs
- [How we're responding to The New York Times' data demands](https://openai.com/index/response-to-nyt-data-demands/), OpenAI, 5 June 2025, updated 22 October 2025
- [Keep chat history on and turn off model training](https://help.openai.com/en/articles/8983130-what-if-i-want-to-keep-my-history-on-but-disable-model-training), OpenAI Help Center
