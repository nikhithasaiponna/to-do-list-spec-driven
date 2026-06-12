# Project Scaffold — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Stand up the two-folder Node+React+SQLite project skeleton described in `2-design.md` so future features have a working frontend, backend, database, test runner, and lint/format toolchain.

**Architecture (recap; see `2-design.md` §1):** Two sibling folders (`backend/`, `frontend/`), each with its own `package.json`. Root `package.json` orchestrates via `concurrently`. Vite proxies `/api/*` → Express on port 3001. SQLite lives at `backend/data/todos.db` (gitignored).

**Tech Stack:** React 18, TypeScript 5, Vite 5, Express 4, `better-sqlite3`, Vitest, `@testing-library/react`, `supertest`, ESLint, Prettier, `concurrently`, `tsx`.

**Task ordering rationale:** `.gitignore` first so nothing ever gets accidentally staged. Then backend skeleton → backend health endpoint (TDD) → backend DB (TDD). Then frontend skeleton → frontend smoke test → frontend health-check page (TDD). Then root orchestration, then ESLint/Prettier, then README, then end-to-end verification.

---

## Task 1: Replace `.gitignore` with Node-aware contents

**Files:**

- Modify: `.gitignore`

- [ ] **Step 1: Overwrite `.gitignore`**

```gitignore
# Node
node_modules/
npm-debug.log*
.npm
.pnpm-debug.log*

# Build output
dist/
build/

# Vite
.vite/

# Env / secrets
.env
.env.*
!.env.example

# SQLite data
backend/data/*.db
backend/data/*.db-journal

# Editor / OS
.DS_Store
.idea/
.vscode/*
!.vscode/settings.json
!.vscode/extensions.json

# Coverage
coverage/
```

- [ ] **Step 2: Verify**

Run: `head -5 .gitignore`
Expected: First line `# Node`, second `node_modules/`.

- [ ] **Step 3: Commit**

```bash
git add .gitignore
git commit -m "chore: switch .gitignore from Java to Node"
```

---

## Task 2: Backend skeleton — `package.json`, `tsconfig.json`, placeholder entry

**Files:**

- Create: `backend/package.json`
- Create: `backend/tsconfig.json`
- Create: `backend/src/index.ts`

- [ ] **Step 1: Create `backend/package.json`**

```json
{
  "name": "todo-backend",
  "private": true,
  "version": "0.0.1",
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsc -p tsconfig.json",
    "start": "node dist/index.js",
    "test": "vitest run",
    "lint": "eslint 'src/**/*.ts' 'tests/**/*.ts'"
  },
  "dependencies": {
    "better-sqlite3": "^12.0.0",
    "cors": "^2.8.5",
    "express": "^4.19.2"
  },
  "devDependencies": {
    "@types/better-sqlite3": "^7.6.11",
    "@types/cors": "^2.8.17",
    "@types/express": "^4.17.21",
    "@types/node": "^20.14.0",
    "@types/supertest": "^6.0.2",
    "@typescript-eslint/eslint-plugin": "^7.18.0",
    "@typescript-eslint/parser": "^7.18.0",
    "eslint": "^8.57.0",
    "supertest": "^7.0.0",
    "tsx": "^4.19.0",
    "typescript": "^5.5.0",
    "vitest": "^2.0.0"
  }
}
```

- [ ] **Step 2: Create `backend/tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "strict": true,
    "esModuleInterop": true,
    "resolveJsonModule": true,
    "skipLibCheck": true,
    "outDir": "dist",
    "rootDir": "src",
    "types": ["node"]
  },
  "include": ["src/**/*"]
}
```

- [ ] **Step 3: Create placeholder `backend/src/index.ts`**

```ts
console.log("backend placeholder — replaced in Task 3");
```

- [ ] **Step 4: Install backend deps**

Run: `cd backend && npm install`
Expected: Exits 0; `backend/node_modules/` populated.

- [ ] **Step 5: Verify TypeScript compiles**

Run: `cd backend && npx tsc --noEmit`
Expected: Exits 0 with no output.

- [ ] **Step 6: Commit**

```bash
git add backend/package.json backend/package-lock.json backend/tsconfig.json backend/src/index.ts
git commit -m "feat(backend): scaffold package.json, tsconfig, placeholder entry"
```

---

## Task 3: Backend `/api/health` endpoint (TDD)

**Files:**

- Create: `backend/src/app.ts`
- Modify: `backend/src/index.ts`
- Create: `backend/tests/health.test.ts`
- Create: `backend/vitest.config.ts`

- [ ] **Step 1: Create `backend/vitest.config.ts`**

```ts
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
  },
});
```

- [ ] **Step 2: Write the failing test `backend/tests/health.test.ts`**

```ts
import { describe, it, expect } from "vitest";
import request from "supertest";
import { app } from "../src/app.js";

describe("GET /api/health", () => {
  it("returns 200 with { ok: true }", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true });
  });
});
```

- [ ] **Step 3: Run the test, watch it fail**

Run: `cd backend && npm test`
Expected: FAIL — `Cannot find module '../src/app.js'`.

- [ ] **Step 4: Implement `backend/src/app.ts`**

```ts
import express, { type Express } from "express";
import cors from "cors";

export const app: Express = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});
```

- [ ] **Step 5: Replace `backend/src/index.ts` with the real server bootstrap**

```ts
import { app } from "./app.js";

const PORT = Number(process.env.PORT ?? 3001);

app.listen(PORT, () => {
  console.log(`backend listening on http://localhost:${PORT}`);
});
```

- [ ] **Step 6: Run the test, watch it pass**

Run: `cd backend && npm test`
Expected: PASS — 1 test passed.

- [ ] **Step 7: Manual sanity check**

Terminal A: `cd backend && npm run dev`
Terminal B: `curl -s http://localhost:3001/api/health`
Expected: `{"ok":true}`
Stop dev server (`Ctrl-C`).

- [ ] **Step 8: Commit**

```bash
git add backend/src/app.ts backend/src/index.ts backend/tests/health.test.ts backend/vitest.config.ts
git commit -m "feat(backend): add /api/health endpoint with supertest coverage"
```

---

## Task 4: Backend SQLite — `db.ts` with `initDb()` (TDD)

**Files:**

- Create: `backend/src/db.ts`
- Create: `backend/src/types.ts`
- Modify: `backend/src/index.ts`
- Create: `backend/tests/db.test.ts`
- Create: `backend/data/.gitkeep`

- [ ] **Step 1: Create `backend/src/types.ts`**

```ts
export type TaskStatus = "active" | "completed";

export interface Task {
  id: number;
  title: string;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
}
```

- [ ] **Step 2: Create the data folder marker**

```bash
mkdir -p backend/data
touch backend/data/.gitkeep
```

- [ ] **Step 3: Write the failing test `backend/tests/db.test.ts`**

```ts
import { describe, it, expect, afterEach } from "vitest";
import { unlinkSync, existsSync } from "node:fs";
import { join } from "node:path";
import { openDb, initDb } from "../src/db.js";

const TMP_DB = join(process.cwd(), "data", "test-init.db");

afterEach(() => {
  if (existsSync(TMP_DB)) unlinkSync(TMP_DB);
});

describe("initDb()", () => {
  it("creates the _scaffold_ping table", () => {
    const db = openDb(TMP_DB);
    initDb(db);
    const row = db
      .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='_scaffold_ping'")
      .get() as { name: string } | undefined;
    expect(row?.name).toBe("_scaffold_ping");
    db.close();
  });
});
```

- [ ] **Step 4: Run the test, watch it fail**

Run: `cd backend && npm test`
Expected: FAIL — `Cannot find module '../src/db.js'`.

- [ ] **Step 5: Implement `backend/src/db.ts`**

```ts
import Database, { type Database as DatabaseType } from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";

export const DEFAULT_DB_PATH = join(process.cwd(), "data", "todos.db");

export function openDb(path: string = DEFAULT_DB_PATH): DatabaseType {
  mkdirSync(dirname(path), { recursive: true });
  return new Database(path);
}

export function initDb(db: DatabaseType): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS _scaffold_ping (
      id INTEGER PRIMARY KEY
    );
  `);
}
```

- [ ] **Step 6: Run the test, watch it pass**

Run: `cd backend && npm test`
Expected: PASS — 2 tests passed (health + db).

- [ ] **Step 7: Wire `initDb()` into the server bootstrap (`backend/src/index.ts`)**

```ts
import { app } from "./app.js";
import { openDb, initDb } from "./db.js";

const PORT = Number(process.env.PORT ?? 3001);

const db = openDb();
initDb(db);

app.listen(PORT, () => {
  console.log(`backend listening on http://localhost:${PORT}`);
});
```

- [ ] **Step 8: Manual sanity check**

```bash
rm -f backend/data/todos.db
cd backend && npm run dev
```

In another terminal:

```bash
ls -la backend/data/todos.db
```

Expected: `todos.db` exists. Stop the dev server.

- [ ] **Step 9: Commit**

```bash
git add backend/src/db.ts backend/src/types.ts backend/src/index.ts backend/tests/db.test.ts backend/data/.gitkeep
git commit -m "feat(backend): add SQLite connection and initDb() with scaffold table"
```

---

## Task 5: Frontend skeleton — `package.json`, `tsconfig`, Vite, blank App

**Files:**

- Create: `frontend/package.json`
- Create: `frontend/tsconfig.json`
- Create: `frontend/tsconfig.node.json`
- Create: `frontend/vite.config.ts`
- Create: `frontend/index.html`
- Create: `frontend/src/main.tsx`
- Create: `frontend/src/App.tsx`
- Create: `frontend/src/types.ts`

- [ ] **Step 1: Create `frontend/package.json`**

```json
{
  "name": "todo-frontend",
  "private": true,
  "version": "0.0.1",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "lint": "eslint 'src/**/*.{ts,tsx}' 'tests/**/*.{ts,tsx}'"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "^6.5.0",
    "@testing-library/react": "^16.0.1",
    "@types/react": "^18.3.3",
    "@types/react-dom": "^18.3.0",
    "@typescript-eslint/eslint-plugin": "^7.18.0",
    "@typescript-eslint/parser": "^7.18.0",
    "@vitejs/plugin-react": "^4.3.1",
    "eslint": "^8.57.0",
    "eslint-plugin-react-hooks": "^4.6.2",
    "eslint-plugin-react-refresh": "^0.4.7",
    "jsdom": "^25.0.0",
    "typescript": "^5.5.0",
    "vite": "^5.4.0",
    "vitest": "^2.0.0"
  }
}
```

- [ ] **Step 2: Create `frontend/tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "Bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "types": ["vitest/globals", "@testing-library/jest-dom"]
  },
  "include": ["src", "tests"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

- [ ] **Step 3: Create `frontend/tsconfig.node.json`**

```json
{
  "compilerOptions": {
    "composite": true,
    "skipLibCheck": true,
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "allowSyntheticDefaultImports": true,
    "strict": true
  },
  "include": ["vite.config.ts"]
}
```

- [ ] **Step 4: Create `frontend/vite.config.ts`**

```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:3001",
        changeOrigin: true,
      },
    },
  },
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/**/*.test.{ts,tsx}"],
  },
});
```

- [ ] **Step 5: Create `frontend/index.html`**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>To-Do</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 6: Create `frontend/src/types.ts`**

```ts
export type TaskStatus = "active" | "completed";

export interface Task {
  id: number;
  title: string;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
}
```

- [ ] **Step 7: Create `frontend/src/App.tsx` (placeholder; Task 7 replaces this)**

```tsx
export function App() {
  return <h1>To-Do — scaffold up</h1>;
}
```

- [ ] **Step 8: Create `frontend/src/main.tsx`**

```tsx
import React from "react";
import ReactDOM from "react-dom/client";
import { App } from "./App.js";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
```

- [ ] **Step 9: Install frontend deps**

Run: `cd frontend && npm install`
Expected: Exits 0; `frontend/node_modules/` populated.

- [ ] **Step 10: Verify dev server starts**

Run: `cd frontend && npm run dev` (background or separate terminal)
Then: `curl -s -o /dev/null -w "%{http_code}\n" http://localhost:5173`
Expected: `200`. Stop the server.

- [ ] **Step 11: Verify TypeScript builds**

Run: `cd frontend && npx tsc -b`
Expected: Exits 0 with no errors.

- [ ] **Step 12: Commit**

```bash
git add frontend/package.json frontend/package-lock.json frontend/tsconfig.json frontend/tsconfig.node.json frontend/vite.config.ts frontend/index.html frontend/src/main.tsx frontend/src/App.tsx frontend/src/types.ts
git commit -m "feat(frontend): scaffold React + Vite + TypeScript skeleton"
```

---

## Task 6: Frontend smoke test (Vitest + Testing Library)

**Files:**

- Create: `frontend/tests/setup.ts`
- Create: `frontend/tests/App.test.tsx`

- [ ] **Step 1: Create `frontend/tests/setup.ts`**

```ts
import "@testing-library/jest-dom";
```

- [ ] **Step 2: Write the placeholder test `frontend/tests/App.test.tsx`**

```tsx
import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { App } from "../src/App.js";

describe("<App />", () => {
  it("renders the scaffold heading", () => {
    render(<App />);
    expect(screen.getByRole("heading", { name: /scaffold up/i })).toBeInTheDocument();
  });
});
```

- [ ] **Step 3: Run the test**

Run: `cd frontend && npm test`
Expected: PASS — 1 test passed.

- [ ] **Step 4: Commit**

```bash
git add frontend/tests/setup.ts frontend/tests/App.test.tsx
git commit -m "test(frontend): add Vitest setup and App smoke test"
```

---

## Task 7: Frontend hits `/api/health` and renders the result (TDD)

**Files:**

- Modify: `frontend/src/App.tsx`
- Modify: `frontend/tests/App.test.tsx`

- [ ] **Step 1: Rewrite the test to assert the health-check behavior**

Replace `frontend/tests/App.test.tsx` with:

```tsx
import { render, screen, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { App } from "../src/App.js";

describe("<App />", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        json: async () => ({ ok: true }),
      })) as unknown as typeof fetch,
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders the heading", () => {
    render(<App />);
    expect(screen.getByRole("heading", { name: /to-do/i })).toBeInTheDocument();
  });

  it("calls /api/health and renders the result", async () => {
    render(<App />);
    await waitFor(() => {
      expect(screen.getByTestId("health")).toHaveTextContent(/ok: true/i);
    });
    expect(fetch).toHaveBeenCalledWith("/api/health");
  });
});
```

- [ ] **Step 2: Run tests, watch the health-check case fail**

Run: `cd frontend && npm test`
Expected: FAIL — `Unable to find an element by: [data-testid="health"]`.

- [ ] **Step 3: Rewrite `frontend/src/App.tsx`**

```tsx
import { useEffect, useState } from "react";

type HealthState = "loading" | "ok" | "error";

export function App() {
  const [state, setState] = useState<HealthState>("loading");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/health")
      .then((res) => res.json())
      .then((body) => {
        if (!cancelled) setState(body.ok ? "ok" : "error");
      })
      .catch(() => {
        if (!cancelled) setState("error");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main>
      <h1>To-Do</h1>
      <p data-testid="health">
        {state === "loading" ? "checking backend…" : `ok: ${state === "ok"}`}
      </p>
    </main>
  );
}
```

- [ ] **Step 4: Run tests, watch them pass**

Run: `cd frontend && npm test`
Expected: PASS — 2 tests passed.

- [ ] **Step 5: Commit**

```bash
git add frontend/src/App.tsx frontend/tests/App.test.tsx
git commit -m "feat(frontend): App fetches /api/health and renders status"
```

---

## Task 8: Root `package.json` — install, dev, test, build orchestration

**Files:**

- Create: `package.json` (at repo root)

- [ ] **Step 1: Create root `package.json`**

```json
{
  "name": "to-do-list-spec-driven",
  "private": true,
  "version": "0.0.1",
  "description": "To-Do List built with a spec-driven workflow",
  "scripts": {
    "install:all": "npm install && npm --prefix backend install && npm --prefix frontend install",
    "dev": "concurrently -n backend,frontend -c blue,green \"npm --prefix backend run dev\" \"npm --prefix frontend run dev\"",
    "test": "npm --prefix backend test && npm --prefix frontend test",
    "build": "npm --prefix backend run build && npm --prefix frontend run build",
    "lint": "npm --prefix backend run lint && npm --prefix frontend run lint",
    "format": "prettier --write \"**/*.{ts,tsx,js,jsx,json,md,html,css}\""
  },
  "devDependencies": {
    "concurrently": "^9.0.0",
    "prettier": "^3.3.0"
  }
}
```

- [ ] **Step 2: Install root deps**

Run: `npm install`
Expected: Exits 0; root `node_modules/` contains `concurrently` and `prettier`.

- [ ] **Step 3: Verify `npm test` orchestrates both sides**

Run: `npm test`
Expected: Backend tests run first (PASS), then frontend tests (PASS). Overall exit 0.

- [ ] **Step 4: Verify `npm run dev` starts both processes**

Run: `npm run dev` (in foreground)
Expected: Output shows `[backend]` and `[frontend]` prefixes; backend logs "listening on http://localhost:3001"; Vite logs "Local: http://localhost:5173".

- [ ] **Step 5: While dev is running, confirm the full loop**

In another terminal:

```bash
curl -s http://localhost:3001/api/health
# Expected: {"ok":true}

curl -s -o /dev/null -w "%{http_code}\n" http://localhost:5173/api/health
# Expected: 200 (proves the Vite proxy forwards /api → backend)
```

Stop `npm run dev` (`Ctrl-C`).

- [ ] **Step 6: Commit**

```bash
git add package.json package-lock.json
git commit -m "feat(root): orchestrate install/dev/test/build with concurrently"
```

---

## Task 9: ESLint per side + Prettier at root

**Files:**

- Create: `backend/.eslintrc.cjs`
- Create: `frontend/.eslintrc.cjs`
- Create: `.prettierrc`
- Create: `.prettierignore`

- [ ] **Step 1: Create `.prettierrc` at the repo root**

```json
{
  "semi": true,
  "singleQuote": false,
  "trailingComma": "all",
  "printWidth": 100,
  "tabWidth": 2
}
```

- [ ] **Step 2: Create `.prettierignore`**

```
node_modules
dist
build
coverage
backend/data
```

- [ ] **Step 3: Create `backend/.eslintrc.cjs`**

```js
module.exports = {
  root: true,
  parser: "@typescript-eslint/parser",
  parserOptions: { ecmaVersion: 2022, sourceType: "module" },
  plugins: ["@typescript-eslint"],
  extends: ["eslint:recommended", "plugin:@typescript-eslint/recommended"],
  env: { node: true, es2022: true },
  ignorePatterns: ["dist/", "node_modules/"],
};
```

- [ ] **Step 4: Create `frontend/.eslintrc.cjs`**

```js
module.exports = {
  root: true,
  parser: "@typescript-eslint/parser",
  parserOptions: { ecmaVersion: 2022, sourceType: "module", ecmaFeatures: { jsx: true } },
  plugins: ["@typescript-eslint", "react-hooks", "react-refresh"],
  extends: [
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended",
    "plugin:react-hooks/recommended",
  ],
  env: { browser: true, es2022: true },
  rules: {
    "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
  },
  ignorePatterns: ["dist/", "node_modules/"],
};
```

- [ ] **Step 5: Run lint on both sides**

Run: `npm run lint`
Expected: Backend lints clean. Frontend lints clean. Overall exit 0.
If any errors surface from generated code, fix them in this task before committing.

- [ ] **Step 6: Run formatter to normalize everything we've written**

Run: `npm run format`
Expected: Prettier rewrites any non-conforming files in place.

- [ ] **Step 7: Re-run tests to make sure formatting didn't break anything**

Run: `npm test`
Expected: All tests still PASS.

- [ ] **Step 8: Commit**

```bash
git add .prettierrc .prettierignore backend/.eslintrc.cjs frontend/.eslintrc.cjs
git add -u   # picks up any formatter-touched files
git commit -m "chore: add ESLint per side and Prettier at root"
```

---

## Task 10: Update top-level `README.md`

**Files:**

- Modify: `README.md`

- [ ] **Step 1: Replace `README.md` with the accurate version**

````markdown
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
````

- [ ] **Step 2: Verify**

Run: `grep -E "install:all|3001|5173" README.md | head -5`
Expected: At least three matches (one per token).

- [ ] **Step 3: Commit**

```bash
git add README.md
git commit -m "docs: rewrite README to match scaffolded structure and scripts"
```

---

## Task 11: End-to-end verification against acceptance criteria

This task runs no new code — it walks the AC list from `1-requirements.md` and verifies each one. If any check fails, fix it in a follow-up commit on the same branch before declaring the scaffold complete.

- [ ] **Step 1: Clean clone simulation**

```bash
rm -rf node_modules backend/node_modules frontend/node_modules
rm -rf backend/dist frontend/dist backend/data/todos.db
npm run install:all
```

Expected: All three installs exit 0.

- [ ] **Step 2: AC #2 — `npm run dev` starts both servers with prefixed output**

Run: `npm run dev` (in foreground)
Expected: Lines prefixed `[backend]` and `[frontend]`; backend logs port 3001; Vite logs port 5173.

- [ ] **Step 3: AC #3, #4 — health endpoint reachable directly and via proxy**

In another terminal:

```bash
curl -s http://localhost:3001/api/health
# Expected: {"ok":true}

curl -s http://localhost:5173/api/health
# Expected: {"ok":true}
```

- [ ] **Step 4: AC #5 — SQLite file is created**

```bash
ls -la backend/data/todos.db
# Expected: file exists.

rm backend/data/todos.db
# (Restart `npm run dev` if needed.)
ls -la backend/data/todos.db
# Expected: file recreated.
```

- [ ] **Step 5: AC #3 (browser path) — open the frontend in a browser**

Open http://localhost:5173 manually.
Expected: Page shows "To-Do" heading and "ok: true".

Stop `npm run dev` (`Ctrl-C`).

- [ ] **Step 6: AC #6 — `npm test` runs both sides and exits non-zero on failure**

Run: `npm test`
Expected: Backend then frontend run; all PASS; overall exit 0.

- [ ] **Step 7: AC #7 — `npm run build` produces dist on both sides**

Run: `npm run build`
Expected: `backend/dist/index.js` and `frontend/dist/index.html` exist.

```bash
ls backend/dist/index.js frontend/dist/index.html
```

- [ ] **Step 8: AC #8 — `npm run lint` exits 0**

Run: `npm run lint`
Expected: Exit 0, no errors.

- [ ] **Step 9: AC #9 — `git status` is clean of generated artifacts**

Run: `git status`
Expected: No untracked entries for `node_modules/`, `backend/data/todos.db`, or `dist/` folders.

- [ ] **Step 10: AC #10 — README matches reality**

Re-read `README.md`. Confirm: every script it advertises (`install:all`, `dev`, `test`, `build`, `lint`, `format`) exists in root `package.json` and behaves as described.

- [ ] **Step 11: Final commit (only if Steps 1–10 required fixes)**

If any verification step above forced a code change, commit those fixes:

```bash
git add -u
git commit -m "fix(scaffold): address AC verification gaps"
```

If everything passed without changes, no commit is needed in this task — the scaffold is complete.

---

## Self-review

**Spec coverage** — every AC in `1-requirements.md` maps to a task here:

- AC #1 (single root install) → Task 8 step 1; verified Task 11 step 1.
- AC #2 (root dev command, distinguishable output) → Task 8 step 1; verified Task 11 step 2.
- AC #3 (browser-visible health roundtrip) → Tasks 3, 5, 7, 8; verified Task 11 step 5.
- AC #4 (health endpoint returns 200 + body) → Task 3; verified Task 11 step 3.
- AC #5 (DB file auto-created, idempotent) → Task 4; verified Task 11 step 4.
- AC #6 (root test command, fails non-zero on failure) → Task 8; verified Task 11 step 6.
- AC #7 (root build command produces dist on both sides) → Task 8; verified Task 11 step 7.
- AC #8 (root lint command, non-zero on error) → Tasks 8, 9; verified Task 11 step 8.
- AC #9 (`git status` clean of generated artifacts) → Task 1 (`.gitignore`); verified Task 11 step 9.
- AC #10 (README matches reality) → Task 10; verified Task 11 step 10.

**Placeholder scan:** no TBDs, no "implement later", no "similar to Task N". Every step contains the code or command needed.

**Type consistency:** `Task` / `TaskStatus` defined identically in `backend/src/types.ts` (Task 4) and `frontend/src/types.ts` (Task 5). `openDb` / `initDb` signatures consistent between Task 4 step 5 and Task 4 step 3 (test).
