# Project Scaffold — Design

Implements `1-requirements.md`. This doc pins every implementation-level
decision the requirements left abstract: file paths, exact command names,
ports, helper packages, schema, config shapes, and the dependency list. If a
decision below conflicts with `1-requirements.md`, treat the requirements doc
as authoritative and update this file rather than letting the docs drift.

## 1. Architecture

```
frontend (Vite, :5173)  ──/api/* via proxy──▶  backend (Express, :3001)  ──▶  SQLite (backend/data/todos.db)
```

- Two sibling folders, no npm workspaces.
- Frontend never talks to SQLite directly — all persistence is HTTP.
- Vite dev proxy avoids CORS in dev. Production CORS is a future-feature
  decision and is intentionally not solved here.
- Root `package.json` orchestrates only; it has no runtime code and no runtime
  dependencies.

## 2. Target file tree

```
to-do-list-spec-driven/
├── package.json                # root: install:all, dev, test, build, lint, format
├── .gitignore                  # rewritten for Node
├── .prettierrc, .prettierignore
├── README.md                   # rewritten to match the real scripts
│
├── backend/
│   ├── package.json
│   ├── tsconfig.json
│   ├── vitest.config.ts
│   ├── .eslintrc.cjs
│   ├── data/.gitkeep           # todos.db lives here at runtime; gitignored
│   ├── src/
│   │   ├── app.ts              # exports Express app (no listen)
│   │   ├── index.ts            # bootstrap: openDb → initDb → listen
│   │   ├── db.ts               # openDb(path?) + initDb(db)
│   │   └── types.ts            # Task interface (unused until features land)
│   └── tests/
│       ├── health.test.ts
│       └── db.test.ts
│
├── frontend/
│   ├── package.json
│   ├── tsconfig.json, tsconfig.node.json
│   ├── vite.config.ts          # vite + dev proxy + vitest block
│   ├── .eslintrc.cjs
│   ├── index.html
│   ├── src/
│   │   ├── main.tsx            # React root
│   │   ├── App.tsx             # fetches /api/health, renders result
│   │   └── types.ts            # Task interface (unused until features land)
│   └── tests/
│       ├── setup.ts            # @testing-library/jest-dom
│       └── App.test.tsx
│
└── features/project-scaffold/  # 1..5-*.md stage docs
```

## 3. Module boundaries

### 3.1 Backend

| File           | Responsibility                                                               |
| -------------- | ---------------------------------------------------------------------------- |
| `src/app.ts`   | Build & export Express `app`. Middleware + routes. **No `listen()`.**        |
| `src/index.ts` | Bootstrap: `openDb()` → `initDb()` → `app.listen(PORT)`.                     |
| `src/db.ts`    | Export `openDb(path?)` and `initDb(db)`. Path and schema split deliberately. |
| `src/types.ts` | `Task`, `TaskStatus` types. Placeholder for first feature.                   |

Splits chosen so tests can `supertest(app)` without binding a port, and so DB
tests can inject a temp path without touching globals.

### 3.2 Frontend

| File             | Responsibility                                                    |
| ---------------- | ----------------------------------------------------------------- |
| `src/main.tsx`   | React root; mounts `<App />` into `#root`.                        |
| `src/App.tsx`    | Single component; fetches `/api/health` on mount, renders status. |
| `src/types.ts`   | `Task`, `TaskStatus` types. Placeholder.                          |
| `tests/setup.ts` | One-line `@testing-library/jest-dom` import.                      |

## 4. Data model

Same shape on both sides (duplicated; no shared package):

```ts
export type TaskStatus = "active" | "completed";

export interface Task {
  id: number; // SQLite INTEGER PRIMARY KEY
  title: string; // visible task text
  status: TaskStatus; // matches the README's filter buckets
  createdAt: string; // ISO-8601
  updatedAt: string; // ISO-8601
}
```

Shape locked here (not at first-feature time) so both files are stable from day
one.

## 5. Scaffold-only schema

```sql
CREATE TABLE IF NOT EXISTS _scaffold_ping (
  id INTEGER PRIMARY KEY
);
```

Purpose: prove the DB file is writable. Underscore prefix flags it as scaffold
debris; the first real feature can drop it. No migrations framework yet —
schema lives inline in `initDb()`.

## 6. Ports and paths

| Concern               | Value                                |
| --------------------- | ------------------------------------ |
| Backend dev port      | `3001`                               |
| Frontend dev port     | `5173` (Vite default)                |
| Dev proxy             | `/api/*` → `http://localhost:3001`   |
| SQLite file (runtime) | `backend/data/todos.db`              |
| Health endpoint       | `GET /api/health` → `{ "ok": true }` |

`PORT` env var, if set, overrides the backend port.

## 7. TypeScript configuration

### 7.1 Backend `tsconfig.json` key options

| Option               | Value          |
| -------------------- | -------------- |
| `target`             | `ES2022`       |
| `module`             | `ESNext`       |
| `moduleResolution`   | `Bundler`      |
| `strict`             | `true`         |
| `esModuleInterop`    | `true`         |
| `outDir` / `rootDir` | `dist` / `src` |
| `types`              | `["node"]`     |

`include`: `src/**/*`. (Tests are excluded from `tsc` because `rootDir: src` would otherwise reject them; Vitest transpiles tests independently.)

### 7.2 Frontend `tsconfig.json` key options

| Option                                             | Value                                         |
| -------------------------------------------------- | --------------------------------------------- |
| `target`                                           | `ES2022`                                      |
| `lib`                                              | `ES2022, DOM, DOM.Iterable`                   |
| `module` / `moduleResolution`                      | `ESNext` / `Bundler`                          |
| `jsx`                                              | `react-jsx`                                   |
| `strict` + `noUnusedLocals` + `noUnusedParameters` | `true`                                        |
| `noEmit`                                           | `true` (Vite bundles; `tsc` only type-checks) |
| `types`                                            | `vitest/globals`, `@testing-library/jest-dom` |

`tsconfig.node.json` is the standard Vite React-TS composite for
`vite.config.ts`.

## 8. Vite configuration shape

```ts
// frontend/vite.config.ts
{
  plugins: [react()],
  server: {
    port: 5173,
    proxy: { "/api": { target: "http://localhost:3001", changeOrigin: true } },
  },
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/**/*.test.{ts,tsx}"],
  },
}
```

Vitest config lives in `vite.config.ts` (not a separate file) so one config
drives both the dev server and tests.

## 9. Scripts

### 9.1 Per-package

| Side     | `dev`                    | `build`                | `test`       | `lint`                                             | other                       |
| -------- | ------------------------ | ---------------------- | ------------ | -------------------------------------------------- | --------------------------- |
| backend  | `tsx watch src/index.ts` | `tsc -p tsconfig.json` | `vitest run` | `eslint 'src/**/*.ts' 'tests/**/*.ts'`             | `start: node dist/index.js` |
| frontend | `vite`                   | `tsc -b && vite build` | `vitest run` | `eslint 'src/**/*.{ts,tsx}' 'tests/**/*.{ts,tsx}'` | `preview: vite preview`     |

### 9.2 Root

| Script        | Command                                                                                                         |
| ------------- | --------------------------------------------------------------------------------------------------------------- |
| `install:all` | `npm install && npm --prefix backend install && npm --prefix frontend install`                                  |
| `dev`         | `concurrently -n backend,frontend -c blue,green "npm --prefix backend run dev" "npm --prefix frontend run dev"` |
| `test`        | `npm --prefix backend test && npm --prefix frontend test`                                                       |
| `build`       | `npm --prefix backend run build && npm --prefix frontend run build`                                             |
| `lint`        | `npm --prefix backend run lint && npm --prefix frontend run lint`                                               |
| `format`      | `prettier --write "**/*.{ts,tsx,js,jsx,json,md,html,css}"`                                                      |

Sequential (`&&`) over parallel for `test`/`build`/`lint` — easier-to-read
output, fast enough that parallelism isn't worth the added complexity.

## 10. Lint / format

| Concern         | Where                    | Preset                                                                         |
| --------------- | ------------------------ | ------------------------------------------------------------------------------ |
| Backend ESLint  | `backend/.eslintrc.cjs`  | `@typescript-eslint/recommended` + node env                                    |
| Frontend ESLint | `frontend/.eslintrc.cjs` | `@typescript-eslint/recommended` + `react-hooks/recommended` + `react-refresh` |
| Prettier        | `/.prettierrc`           | 100-col, double-quote, trailing commas, semicolons, 2-space indent             |

Per-side ESLint configs (not one root config) because React rules don't belong
on the backend. Two small files > one clever file.

## 11. Testing strategy

### 11.1 Backend

- Vitest, **node** environment.
- HTTP: `supertest(app)` — no port bound, no cleanup.
- DB: real temp SQLite file (created in `backend/data/`, deleted in `afterEach`).
  **Not mocked** — `better-sqlite3` _is_ the contract.
- Scaffold ships: `health.test.ts` + `db.test.ts`.

### 11.2 Frontend

- Vitest, **jsdom** environment.
- `@testing-library/react` + `jest-dom` matchers. Prefer role/text queries;
  test ID acceptable for the health indicator since it's a status string, not a
  labeled landmark.
- Network: `vi.stubGlobal("fetch", ...)` per test. No MSW yet.
- Scaffold ships: `App.test.tsx` (asserts heading renders and `/api/health`
  fetch lands).

## 12. Dependencies

### 12.1 Backend

- **Runtime:** `express`, `cors`, `better-sqlite3`
- **Dev:** `typescript`, `tsx`, `vitest`, `supertest`, `eslint`,
  `@typescript-eslint/parser`, `@typescript-eslint/eslint-plugin`,
  `@types/express`, `@types/cors`, `@types/better-sqlite3`, `@types/node`,
  `@types/supertest`

### 12.2 Frontend

- **Runtime:** `react`, `react-dom`
- **Dev:** `typescript`, `vite`, `@vitejs/plugin-react`, `vitest`, `jsdom`,
  `@testing-library/react`, `@testing-library/jest-dom`, `@types/react`,
  `@types/react-dom`, `eslint`, `@typescript-eslint/parser`,
  `@typescript-eslint/eslint-plugin`, `eslint-plugin-react-hooks`,
  `eslint-plugin-react-refresh`

### 12.3 Root

- **Dev:** `concurrently`, `prettier`

## 13. AC → design map

Quick cross-check: each acceptance criterion in `1-requirements.md` is satisfied
by concrete design choices here.

| AC# | Requirement                                               | Design element(s)                                                    |
| --- | --------------------------------------------------------- | -------------------------------------------------------------------- |
| 1   | Single root install command                               | `install:all` in §9.2                                                |
| 2   | Single root dev command, distinguishable output           | `dev` in §9.2 (`concurrently -n -c`)                                 |
| 3   | Browser-visible health roundtrip                          | `App.tsx` (§3.2) + dev proxy (§8) + `/api/health` (§6)               |
| 4   | Health endpoint returns 200 + body                        | `app.ts` route (§3.1) + `/api/health` (§6)                           |
| 5   | DB file auto-created on startup; idempotent               | `openDb()` mkdirs; `initDb()` uses `CREATE TABLE IF NOT EXISTS` (§5) |
| 6   | Root test command runs both sides; exits non-zero on fail | `test` in §9.2 (sequential `&&`)                                     |
| 7   | Root build command produces dist on both sides            | `build` in §9.2; backend `tsc`, frontend `vite build`                |
| 8   | Root lint command exits non-zero on error                 | `lint` in §9.2; per-side configs in §10                              |
| 9   | `git status` clean after install + dev run                | `.gitignore` covers `node_modules/`, `dist/`, `*.db`                 |
| 10  | README matches reality                                    | README rewritten in stage 3 task; lists scripts in §9.2              |

## 14. Open design questions

None. If stage 3 or 4 surfaces a question that forces a change here, update
this file rather than letting the stages drift apart.
