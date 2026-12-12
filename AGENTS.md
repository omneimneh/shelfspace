# Shelfspace

Shelfspace is a production-grade movie library web app, built from zero. Books may follow later as a separate feature.
Scope: [docs/requirements.md](docs/requirements.md). Decisions and reasons: [docs/decisions.md](docs/decisions.md).

Decided: React Router in framework mode with server rendering, a GraphQL API on Yoga and Pothos, TypeScript, Prisma 7, Docker, Railway, Supabase Postgres, and Backblaze B2. The user decides everything else in the stack.

## Skills

Before a task in this table, read the matching file in full. Do this even if your tool does not load skills by itself.

| When you are about to | Read |
| --- | --- |
| Add, upgrade, or replace a package, image, font, icon set, or dataset | `.agents/skills/add-dependency/SKILL.md` |
| Touch auth, roles, user input, stored data, secrets, uploads, or infrastructure | `.agents/skills/secure-code/SKILL.md` |
| Write terms, privacy, cookie, license, or consent text, or collect personal data | `.agents/skills/legal-content/SKILL.md` |
| Choose a tool, architecture, feature scope, or a user-facing name | `.agents/skills/make-decision/SKILL.md` |
| Build or change any page or UI component | `.agents/skills/build-frontend/SKILL.md` |
| Finish a feature or a significant change | `.agents/skills/update-docs/SKILL.md` |
| Create a commit, branch, or pull request | `.agents/skills/commit-changes/SKILL.md` |

## Ask first

- Ask the user about functional requirements, use cases, feature names, page names, and tech stack. Never guess these.
- When a request is broad or has several valid approaches, ask direct questions before you write code.
- Give a recommendation with each question. Research it first when facts matter.
- Decide small, reversible details yourself and mention them.
- Work frontend first: get a draft design approved, build the UI, then define the schema and API it needs.

## Legal

- Use only software, data, and media whose license permits commercial use.
- Give credit wherever a license requires it.
- Never reverse engineer, crack, bypass license checks, or scrape against a site's terms. Never help with this indirectly.
- Aim to comply with the law in every country. If something may be illegal anywhere, stop and ask.

## Security

- Security comes before speed and convenience. Treat your own code as unsafe until you have checked it.
- Never commit, log, or print credentials. Keep real values in untracked `.env` files and placeholders in `.env.example`.
- Scan for known vulnerabilities whenever dependencies change. Do not ignore a finding without user approval.
- Enforce permissions on the server. UI checks are only for convenience.

## Code quality

- Use strict TypeScript. Avoid `any`, and do not silence type or lint errors to make a check pass.
- Give each file, component, and function one responsibility. Organize code by feature.
- Follow the folders and boundaries in [docs/structure.md](docs/structure.md). The site and admin never import from each other.
- Keep shared catalog code free of movie-only fields and rules. Do not build book features yet.
- Avoid global mutable state, duplicated logic, and abstractions with no current need.
- Keep features easy to run and test alone, without starting the whole system.
- Watch performance, bundle size, build time, and hosting cost.
- Test behavior, including failures and denied access.
- Run formatting, linting, type checks, and tests before you call work done. Report failures honestly.

## Comments

- Let names and structure explain the code. Do not narrate what the code does.
- Add a short comment only for a non-obvious reason, constraint, or edge case.
- Document public APIs with the language standard, such as TSDoc for shared packages.

## Writing

- Use US English everywhere, including code: "color", not "colour".
- Write short, simple, grammatical sentences of 25 words or fewer.

## Context and docs

- Read `docs/features/<feature>.md` before you explore that feature's code.
- Update docs in the same change as the code they describe.
- Keep this file under 100 lines. Put detail in a skill or a doc, and link to it.

## Commands

Run these from the repository root. They need Node 26 and pnpm 12.

| Command | Purpose |
| --- | --- |
| `pnpm install` | Install packages |
| `pnpm dev` | Run the site and the API with live reload |
| `pnpm docker` | Build and run the whole app in Docker at port 3000 |
| `pnpm db:start` | Start the local database and image store in Docker |
| `pnpm db:migrate` | Apply table changes, or create them with `--name` |
| `pnpm db:seed` | Add missing movies |
| `pnpm make-admin <email>` | Make a confirmed member an admin |
| `pnpm storybook` | Show the design system at port 6006 |
| `pnpm build` | Build for production |
| `pnpm check` | Run format, lint, type, and test checks |
| `pnpm journeys` | Build the site, and test full journeys in a browser |
| `pnpm format` | Format all files |
| `pnpm scan` | Scan packages for known vulnerabilities |

Put versions used by more than one package in the `catalog` in `pnpm-workspace.yaml`.
