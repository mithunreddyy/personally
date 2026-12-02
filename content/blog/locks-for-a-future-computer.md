---
title: "Post-quantum key exchange in browsers"
date: 2026-11-08
category: "Tech"
excerpt: "Browsers now protect most connections with a hybrid of X25519 and ML-KEM, so recorded traffic stays safe if a large quantum computer is ever built. Origin servers are further behind."
published: true
---

An attacker can record encrypted traffic today and keep it until a quantum computer exists that can decrypt it. The strategy is called harvest now, decrypt later, and it's why browsers have switched to a post-quantum key exchange. If you opened a website this week, it most likely used one.

## Key exchange today

Every HTTPS connection starts with a key exchange. Your browser and the server agree on a secret key over an open network, in a way that someone listening can't work out. For years that has been done with elliptic-curve maths, most often a method called X25519.

X25519 is safe against every computer that exists. The worry is a large, reliable quantum computer. In 1994 Peter Shor showed that such a machine could solve the maths behind both elliptic-curve and RSA cryptography quickly. Nobody has built a quantum computer big enough to do it, and estimates of when anyone will vary widely. Traffic recorded today can be decrypted whenever one is built.

## The NIST standards

In August 2024 the US National Institute of Standards and Technology (NIST) published its first three post-quantum standards:

- FIPS 203, ML-KEM, for agreeing on keys. This is the one that protects your browsing.
- FIPS 204, ML-DSA, for digital signatures, formerly known as CRYSTALS-Dilithium.
- FIPS 205, SLH-DSA, also for signatures, formerly SPHINCS+.

ML-KEM is built on lattice problems, a kind of maths for which nobody knows a fast attack, on ordinary or quantum computers.

## Hybrid key exchange

New algorithms haven't had decades of attack, so browsers didn't replace X25519 with ML-KEM. They use both at once, in a hybrid called `X25519MLKEM768`. The final key mixes a secret from each method, so an attacker has to break both. If a flaw turns up in ML-KEM, X25519 still protects the key; if a quantum computer breaks X25519, ML-KEM still does.

The price is size. An X25519 public key is 32 bytes, and an ML-KEM-768 public key is 1,184 bytes. That adds about a kilobyte to the first message of a connection, which you won't notice, although some old network equipment that expected small handshakes did.

## Adoption

Chrome, Firefox, Edge and Safari all offer the hybrid now. In September 2026, Cloudflare reported that about 70% of the browser traffic reaching its network was protected with hybrid ML-KEM, but only about 15% of the origin servers Cloudflare connects to behind that supported it.

Browsers update themselves every few weeks, while servers are configured once and left alone. So the hybrid mostly protects the stretch between your browser and the nearest large network, and origin servers are catching up slowly.

You can check any site yourself. In Chrome, open DevTools, go to the Security panel and look at the connection. If the key exchange says `X25519MLKEM768`, that connection is using the hybrid.

## What's still to do

Key exchange went first because recorded traffic is the threat: a recorded session can be decrypted later, but a forged signature is only useful while the conversation is happening. Signatures, the certificates that prove a site is who it says it is, are a harder change: the post-quantum versions are much larger, and they touch every certificate authority on earth. That work is under way and will take years.

NIST's draft transition plan proposes deprecating today's RSA and elliptic-curve methods by 2030 and disallowing them by 2035. If you run servers, make sure your TLS library and load balancer offer the hybrid key exchange, then check that they do.

## Sources

- [NIST releases first 3 finalized post-quantum encryption standards](https://www.nist.gov/news-events/news/2024/08/nist-releases-first-3-finalized-post-quantum-encryption-standards), NIST, August 2024
- [Is your domain using post-quantum encryption?](https://blog.cloudflare.com/post-quantum-visibility/), Cloudflare, 29 September 2026
- [Post-quantum encryption adoption](https://radar.cloudflare.com/post-quantum), Cloudflare Radar
