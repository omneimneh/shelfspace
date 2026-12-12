---
name: make-decision
description: How to research options, ask the user, and record the result. Use when choosing a framework, library category, database, hosting, or architecture, or when feature scope, use cases, roles, or page and feature names are unclear.
---

# Make a decision

The user owns product and tech stack decisions. Your job is to make each choice easy and well informed.

## 1. Understand

- Read `docs/requirements.md`, and `docs/decisions.md`. Do not reopen a settled decision without new facts.
- Separate what is known from what you assume.

## 2. Research

- Check current official docs, pricing pages, and real production examples. Your memory may be outdated.
- Compare two or three realistic options.
- Judge fit, ease of use, reliability, security, license, performance, and maintenance.
- Estimate cost for hosting, storage, bandwidth, and backups. Cover both the free tier and expected growth.
- Prefer simple, proven options that run locally without a heavy setup. Note any vendor lock-in.

## 3. Ask

- Group related questions. Put blocking questions first.
- For each question, give short options, the main trade-off, and your recommendation.
- Challenge the request politely if it conflicts with a requirement or has a hidden cost.
- Wait for the answer before you build anything that depends on it.

## 4. Record

Add lasting decisions to `docs/decisions.md`. It has two sections:

- **Architecture & trade-offs:** the choice, the reason, rejected options, shortcuts, and what production would do differently.
- **AI suggestions that changed:** where AI output was wrong, rejected, or rewritten, and why.

`DECISIONS.md` in the root is the short version that reviewers read. Keep it under 900 words, with exactly two sections. Change it only for a key decision.

Keep entries short and factual. Never invent a reason, a mistake, or a user opinion. The user must be able to defend every line.
