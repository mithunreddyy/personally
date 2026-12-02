---
title: "MCP drops sessions in its July 2026 spec"
date: 2026-11-24
category: "AI"
excerpt: "The 28 July 2026 Model Context Protocol specification removes the handshake and the session ID. Every request carries what the server needs to know, so any copy of a server can answer it."
published: true
---

A server no longer has to remember which client it is talking to. If you run MCP servers behind a load balancer, this is the part of the release that changes how you deploy them.

## What MCP is

Anthropic introduced MCP in November 2024 as an open standard for connecting AI applications to the things they need: files, databases, issue trackers, calendars. It has three roles. The **host** is the app you talk to, like a chat app or a code editor. Inside it, a **client** keeps one connection to each **server**, and a server is a small program that offers **tools** (actions the model can call), **resources** (data it can read) and **prompts** (templates it can fill in). Write a server once and any host that speaks MCP can use it. In December 2025 Anthropic gave the protocol to the Agentic AI Foundation, a fund under the Linux Foundation that Anthropic, Block and OpenAI co-founded.

## Sessions before July

Until this summer, the client and server opened with a handshake (`initialize`, then `initialized`), agreed on what each could do, and got a session ID. Every later message relied on that shared state.

That works on one laptop and gets awkward in a data centre. If you run ten copies of a server behind a load balancer, the request that arrives at copy number seven has to find the session that copy number two remembers. So you add sticky routing, a shared session store, or both, and a service that could have been stateless now carries state you have to look after.

## Requests that stand alone

The new spec turns MCP into request and response. The handshake and the `Mcp-Session-Id` header are gone. Every request now carries what the server needs to know about the caller, including its protocol version, who it is and what it can do, in a `_meta` field. A client that wants to know a server's abilities up front can ask with a new optional `server/discover` call.

The spec's own summary of the result: any request can now land on any server instance behind a plain round-robin load balancer, without shared storage.

## Tools that need state

Some tools do need memory, like a shopping cart or a long-running export. For those, the server returns an explicit handle from a tool call, and the model passes that handle back as an argument next time.

```json
{ "tool": "add_to_cart", "arguments": { "cart": "c_8f2a", "item": "kettle" } }
```

The state still exists, but it travels in the request where you can inspect it, instead of living inside a connection.

## Questions from the server

The old protocol let a server call the client back mid-request, for instance to ask the user a question, which needed a stream held open the whole time. The new spec replaces it with multi round-trip requests: the server replies with `resultType: "input_required"`, and the client sends the call again with the answers in `inputResponses`. It costs one extra round trip and needs no long-lived stream.

## Smaller changes

- Streamable HTTP requests carry `Mcp-Method` and `Mcp-Name` headers, so a gateway can route a call without opening its body.
- Lists of tools, prompts and resources come with `ttlMs` and `cacheScope`, so a client knows how long it may cache them.
- Tasks moved out of the core and into an extension, alongside MCP Apps and enterprise-managed authorisation. The core gets smaller and the extras become optional.
- Clients must check the `iss` value an authorisation server returns before redeeming a code, and dynamic client registration is deprecated in favour of client ID metadata documents.
- A formal deprecation policy promises at least twelve months' notice. Roots, sampling and logging are deprecated under it, and so is the older HTTP+SSE transport.

The TypeScript, Python, Go and C# SDKs already speak the new version, and the Rust SDK is in beta.

## Why statelessness helps

Statelessness is what made the web easy to scale. A web server doesn't remember you between page loads; cookies and tokens carry who you are, and any machine in the fleet can answer. With this spec, MCP servers can be deployed, cached, routed and restarted the same way as any other web service you run.

## Sources

- [Introducing the Model Context Protocol](https://www.anthropic.com/news/model-context-protocol), Anthropic, November 2024
- [Donating MCP and establishing the Agentic AI Foundation](https://www.anthropic.com/news/donating-the-model-context-protocol-and-establishing-of-the-agentic-ai-foundation), Anthropic, 9 December 2025
- [The 2026-07-28 specification](https://blog.modelcontextprotocol.io/posts/2026-07-28/), MCP blog, 28 July 2026
