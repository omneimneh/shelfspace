---
name: update-docs
description: Keep project docs accurate and small so agents can understand code without re-indexing the repo. Use when finishing a feature or significant change, changing setup, commands, or architecture, or when a doc is found to be wrong.
---

# Update the docs

Update docs in the same change as the code. Skip this for small fixes that make no doc outdated.

## Where things go

| Content | File |
| --- | --- |
| Rules for every task, and commands | `AGENTS.md`, under 100 lines |
| Steps for one type of task | `.agents/skills/<name>/SKILL.md` |
| How a feature works | `docs/features/<feature>.md` |
| Scope and requirements | `docs/requirements.md` |
| Folders, boundaries, and where code goes | `docs/structure.md` |
| Colors, type, shared UI parts, and motion rules | `docs/design-system.md` |
| Setup and usage for people | `README.md` |
| Lasting decisions, with reasons | `docs/decisions.md` |
| The short version for reviewers, with AI usage | `DECISIONS.md`, under 900 words |
| How to use the GraphQL API | `docs/api-guide.md` |

State each fact in one place and link to it elsewhere.

## Feature doc format

Aim for 60 lines or fewer. Split the doc if it covers two features.

```markdown
# <Feature name>

<What it does and for whom, in one or two sentences.>

## Code map
- `path/to/folder`: its responsibility

## How it works
<The main flow, in short steps.>

## Rules
<Permissions, limits, and edge cases that are not obvious from the code.>

## Test
<The command that runs only this feature's tests.>
```

## Steps

1. Find the docs that mention the changed behavior, paths, or commands.
2. Fix or delete outdated text. Do not add change history, because git already holds it.
3. Create a feature doc if the feature is new.
4. Check every path, link, and command you wrote.

Do not copy code into docs. Do not describe planned work as if it exists.

## Add or change a skill

- Create a skill only for repeated work that needs more detail than `AGENTS.md` can hold.
- Match the folder name and the `name` field. Use lowercase letters and hyphens.
- Say what the skill does and when to use it in `description`.
- Add or update its row in the `AGENTS.md` skills table. Some tools find skills only through that table.
