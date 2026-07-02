# Project Scaffold — Requirements

## Purpose

Establish a baseline project structure, tooling, and dev workflow so that future
features (`add-task`, `complete-task`, etc.) have a working environment to build
against. This work is itself treated as a feature so it follows the project's
spec-driven convention (see `features/README.md`).

The scaffold deliberately ships **no to-do feature code**. It exists only to
prove end-to-end wiring works and to give every subsequent feature a predictable
starting point.

## Scope

### In scope (capabilities the scaffold must deliver)

- A working frontend dev server.
- A working backend HTTP server.
- A persistent local database the backend can read and write.
- End-to-end proof that the frontend can call the backend without manual CORS
  setup in dev.
- A test runner usable on both sides, with at least one placeholder test per
  side.
- A linter and a formatter usable across the codebase.
- A `.gitignore` aware of the chosen stack's artifacts.
- A top-level `README.md` whose advertised commands actually work.

### Out of scope

- Any to-do feature endpoints, schemas, or UI (lists, forms, filters, toggles).
- Auth, user accounts, sessions.
- Migrations framework, ORM, or query builder.
- Pre-commit hooks, CI configuration, Docker, deployment.
- Production-grade security hardening (CORS policy, rate limiting, headers).
- Shared / cross-package types between frontend and backend.

## Stack constraints (locked in during brainstorming)

These constrain the design. Changing any of them requires revisiting
brainstorming, not stage 2.

| Concern            | Choice                                    |
| ------------------ | ----------------------------------------- |
| Repo layout        | Two folders, separate `package.json` each |
| Workspaces         | None                                      |
| Frontend stack     | React + TypeScript + Vite                 |
| Backend stack      | Node + Express + TypeScript               |
| Database           | SQLite (`better-sqlite3`)                 |
| Test runner        | Vitest on both sides                      |
| Linter / formatter | ESLint per side + Prettier at the root    |

## Contributor stories

(Adapted from user stories; the "user" of a scaffold is a contributor.)

1. **As a contributor cloning the repo for the first time**, I want a single
   documented command to install all dependencies, so I don't have to discover
   which folders need their own install step.

2. **As a contributor starting a dev session**, I want one command at the repo
   root that starts both servers with clear, distinguishable output, so I don't
   need two terminals or remember two commands.

3. **As a contributor adding the first real feature**, I want the frontend to
   already be able to call backend endpoints without configuring CORS, so I can
   focus on the feature itself.

4. **As a contributor running the test suite**, I want one root-level command
   that runs tests on both sides and exits non-zero if either side fails, so CI
   (when added later) can wire to a single command.

5. **As a contributor opening the project in an editor**, I want TypeScript,
   ESLint, and Prettier already configured, so type errors and style drift are
   caught immediately.

## Acceptance criteria

The scaffold is complete when **all** of the following are true on a fresh
clone. (Specific command names, ports, and paths are pinned in `2-design.md`.)

1. A single documented root command installs dependencies for the root and both
   sub-packages, succeeding from a clean checkout.
2. A single root command starts both servers with output from each prefixed and
   visually distinguishable.
3. With both servers running, opening the frontend in a browser shows a page
   indicating the backend is reachable; the result of an end-to-end backend
   health check is visible to the user.
4. The backend's health endpoint, when hit directly, returns `200` with a body
   indicating health.
5. The backend, on first startup, creates its database file if it does not exist
   and runs schema initialization without error. Deleting the file and
   restarting recreates it cleanly.
6. A single root command runs all tests on both sides. If either side fails, the
   command exits non-zero.
7. A single root command produces a production build for both sides; each build
   artifact is independently runnable.
8. A single root command lints both sides and exits non-zero on any error.
9. After install and a dev run, `git status` shows no unintended untracked or
   modified files — installed dependencies, generated database files, and build
   output are all gitignored.
10. The top-level `README.md` accurately reflects the install and dev workflow.
    No advertised script is missing or broken.

## Carried-forward constraints

These follow from the scope decisions above and inform later stages:

- **Production deployment is undefined.** When a deploy story is needed, CORS,
  static-asset serving, and process management become real questions. Permissive
  dev defaults are not production-ready and that is fine for the scaffold.
- **The `Task` type will exist twice** once features land — duplicated on each
  side. Drift is the contributor's responsibility until workspaces are
  introduced.
- **No migrations strategy.** The first feature that needs a real schema picks
  the approach in its own stage 2.

## Open questions

None. If a question surfaces in stage 2 (design) or stage 3 (planning) that
forces a change to anything above, update this document rather than letting the
stages drift.
