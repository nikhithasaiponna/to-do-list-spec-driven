# To-Do List (Spec-Driven)

A simple to-do list application built using a spec-driven development workflow — features are defined in specs first, then implemented against them.

## Features (planned)

- Add, edit, and delete tasks
- Mark tasks as complete or incomplete
- Filter tasks by status (all / active / completed)
- Persistent storage so tasks survive reloads

## Getting Started

### Prerequisites

- Node.js 20+ and npm

### Installation

```bash
git clone https://github.com/<your-username>/to-do-list-spec-driven.git
cd to-do-list-spec-driven
npm run install:all
```

`install:all` installs dependencies for the root, `backend/`, and `frontend/`. Running plain `npm install` only installs root tooling — you'll get "module not found" errors if you skip `install:all`.

### Run

```bash
npm run dev
```

- Backend API: http://localhost:3001 (Express)
- Frontend: http://localhost:5173 (Vite)

The Vite dev server proxies `/api/*` to the backend, so the frontend calls `fetch("/api/...")` without CORS configuration.

## Project Structure

```
to-do-list-spec-driven/
├── package.json          # root: orchestration scripts only
├── backend/              # Express + TypeScript + SQLite
│   ├── src/
│   └── tests/
├── frontend/             # React + TypeScript + Vite
│   ├── src/
│   └── tests/
└── features/             # spec-driven workflow docs per feature
```

## Spec-Driven Workflow

Each feature is developed through five sequential stages under `features/<feature-name>/`:

1. `1-requirements.md` — what to build
2. `2-design.md` — how to build it
3. `3-planning.md` — task breakdown
4. `4-implementation.md` — decisions captured during build
5. `5-testing.md` — verification against stage 1

See `features/README.md` for the full convention.

## Scripts

- `npm run install:all` — install deps for root, backend, and frontend
- `npm run dev` — start backend and frontend concurrently
- `npm test` — run Vitest on both sides
- `npm run build` — build both sides for production
- `npm run lint` — ESLint on both sides
- `npm run format` — Prettier across the repo

## License

MIT
