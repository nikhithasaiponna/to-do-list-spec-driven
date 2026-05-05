# Features

Each feature in this project lives in its own folder under `features/` and is developed in five sequential, document-driven stages. The output of each stage is the input to the next.

## Stages

1. **Requirements** — `1-requirements.md`: what the feature must do, user stories, acceptance criteria, constraints.
2. **Design** — `2-design.md`: high-level approach, data model, UI sketches, API/contract decisions, derived from the requirements.
3. **Planning** — `3-planning.md`: breakdown into tasks, sequencing, estimates, risks, derived from the design.
4. **Implementation** — `4-implementation.md`: notes captured while building (decisions made, deviations from the plan, links to commits/PRs).
5. **Testing** — `5-testing.md`: test plan, cases covered, results, sign-off against the original requirements.

## Folder Layout

```
features/
└── <feature-name>/
    ├── 1-requirements.md
    ├── 2-design.md
    ├── 3-planning.md
    ├── 4-implementation.md
    └── 5-testing.md
```

## Workflow

1. Create a new folder under `features/` named after the feature (kebab-case, e.g. `add-task`).
2. Fill in stage 1, then use its content as input to generate stage 2, and so on through stage 5.
3. If a later stage forces a change to an earlier doc, update the earlier doc rather than letting them drift.
