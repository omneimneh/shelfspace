---
name: commit-changes
description: Commit message format and safety checks for Git. Use before creating a commit, branch, or pull request, or when writing a pull request title.
---

# Commit changes

We follow [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/). Commit or push only when the user asks.

## Format

```text
<type>(<scope>): <summary>

<body>

<footer>
```

- **Summary:** use the imperative mood, start in lowercase, and end without a period. Aim for 50 characters in the whole first line, and never pass 72.
- **Scope:** optional. Use the feature or area, such as `catalog`, `auth`, `lists`, or `admin`. Leave it out when the change covers several areas.
- **Body:** optional. Explain why, not what, and wrap lines at 72 characters.
- **Footer:** optional. Put issue links, breaking changes, and co-authors here.

## Types

| Type | Use it for |
| --- | --- |
| `feat` | A new capability for users or API clients |
| `fix` | A bug or security fix |
| `perf` | A change that only improves speed or size |
| `refactor` | A code change that keeps behavior the same |
| `style` | Code formatting only, never visual design |
| `test` | Tests only |
| `docs` | Documentation and agent rules only |
| `build` | Dependencies, Docker, and build tools |
| `ci` | CI configuration |
| `chore` | Upkeep that fits no other type |
| `revert` | Undoing an earlier commit. Name its hash in the body. |

Mark a breaking change with `!` before the colon, and explain it in a `BREAKING CHANGE:` footer.

## Examples

```text
feat(catalog): filter movies by streaming service
```

```text
fix(auth): block role changes that remove the last admin

Two requests at the same time could each pass the check and leave the
app without an admin. The check now runs inside the transaction.
```

## Before you commit

1. Review the full diff and stage files by name. Do not use `git add .` without checking what it adds.
2. Check that no secret, personal data, or unrelated change is staged. The repository is public.
3. Run the checks listed in `AGENTS.md`. Do not skip hooks.
4. Keep one logical change in each commit. Include its tests and docs.
5. Credit AI help with a `Co-Authored-By` footer.

Never rewrite history that is already pushed. If a secret was committed, tell the user and rotate it first, because removing it from Git is not enough.
