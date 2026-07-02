# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository Status

This repo is in its earliest stage — no application source code, build system, or test framework exists yet. The `.gitignore` is configured for Java artifacts, but no language/stack has been committed. Don't assume a stack until source files appear; ask or infer from new files added by the user.

## Spec-Driven Workflow (the core convention here)

Features are developed by producing documents through five sequential stages, where the output of each stage feeds the next. Every feature lives in its own folder under `features/<feature-name>/` containing:

1. `1-requirements.md` — user stories, acceptance criteria, constraints
2. `2-design.md` — approach, data model, contracts (derived from stage 1)
3. `3-planning.md` — task breakdown, sequencing, risks (derived from stage 2)
4. `4-implementation.md` — decisions and deviations captured while building
5. `5-testing.md` — test plan, results, sign-off against stage 1

Rules to follow when working on features:

- When generating a later-stage doc, treat the earlier-stage doc as the authoritative input. Don't reintroduce requirements not traceable back to stage 1.
- If a later stage forces a change to an earlier doc, **update the earlier doc** rather than letting them drift.
- Feature folder names are kebab-case (e.g. `add-task`).
- Before writing code for a feature, confirm stages 1–3 exist for it.

## Working in This Repo

- `features/README.md` is the source of truth for the workflow — re-read it if conventions seem ambiguous.
- The top-level `README.md` lists features the app should eventually have (add/edit/delete tasks, complete/incomplete, filter by status, persistence). It also advertises `npm run dev` / `npm test` / `npm run build`, but **no `package.json` exists yet** — those scripts are aspirational. Don't run them until the project is actually scaffolded.
