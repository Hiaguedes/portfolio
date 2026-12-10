---
kind: task
name: task-portfolio-architecture
status: clean
issue_count: 0
sources_mtime:
  docs/tasks/task-portfolio-architecture/context.md: "2026-12-10T15:24:35-03:00"
  docs/decisions/technical-decisions-portfolio-architecture.md: "2026-12-10T15:15:16-03:00"
  docs/tasks/task-portfolio-architecture/library-refs.md: "2026-12-10T15:24:35-03:00"
issues:
  - id: IC-1
    status: resolved
    summary: "TD-09 Decision (B) contradicts its Recommendation prose (describes A)"
    resolved_by: portfolio-architecture/TD-09
  - id: IC-2
    status: resolved
    summary: "TD-01 is Scope: Frontend but UI Inventory is deferred (orphan risk)"
    resolved_by: marker_frontend_runtime
  - id: IC-3
    status: resolved
    summary: "TD-02 is Scope: Frontend but UI Inventory is deferred (orphan risk)"
    resolved_by: marker_frontend_runtime
  - id: IC-4
    status: resolved
    summary: "TD-03 is Scope: Frontend but UI Inventory is deferred (orphan risk)"
    resolved_by: marker_frontend_runtime
  - id: IC-5
    status: resolved
    summary: "TD-04 is Scope: Frontend but UI Inventory is deferred (orphan risk)"
    resolved_by: marker_frontend_runtime
  - id: IC-6
    status: resolved
    summary: "TD-05 is Scope: Frontend but UI Inventory is deferred (orphan risk)"
    resolved_by: marker_frontend_runtime
  - id: IC-7
    status: resolved
    summary: "TD-06 is Scope: Frontend but UI Inventory is deferred (orphan risk)"
    resolved_by: marker_frontend_runtime
  - id: IC-8
    status: resolved
    summary: "TD-07 is Scope: Frontend but UI Inventory is deferred (orphan risk)"
    resolved_by: marker_frontend_runtime
  - id: IC-9
    status: resolved
    summary: "TD-08 is Scope: Frontend but UI Inventory is deferred (orphan risk)"
    resolved_by: marker_frontend_runtime
  - id: IC-10
    status: resolved
    summary: "TD-09 is Scope: Frontend but UI Inventory is deferred (orphan risk)"
    resolved_by: marker_frontend_runtime
  - id: AMB-1
    status: resolved
    summary: "Scope 'initial architecture' does not bound what the first cut delivers"
    resolved_by: clarification
  - id: MD-1
    status: resolved
    summary: "No TD decides the testing strategy; no testing guide exists for this project"
    resolved_by: portfolio-architecture/TD-11
---

# task-portfolio-architecture — Validation

## Findings

### Inconsistencies

_None._

### Ambiguities

_None._

### Missing Decisions

_None._

### Dependency Gaps

_None._

### Inherited Constraint Conflicts

_None._

### Unresolved Open Questions

_None._

### UI Coverage Gaps

_None._

## Resolved Issues

- **IC-1** _(resolved_by portfolio-architecture/TD-09)_ — TD-09 Recommendation rewritten to describe the decided option B (own serverless endpoint), noting it is the user's choice over the researched option A.
- **IC-2** _(resolved_by marker_frontend_runtime)_ — TD portfolio-architecture/TD-01 re-classified as Renders in: frontend-runtime; UI Inventory body flipped to logic-only placeholder. Decisions Detail + Decisions Index row patched in context.md.
- **IC-3** _(resolved_by marker_frontend_runtime)_ — TD portfolio-architecture/TD-02 re-classified as Renders in: frontend-runtime (UI Inventory already logic-only; Decisions Detail + Index patched).
- **IC-4** _(resolved_by marker_frontend_runtime)_ — TD portfolio-architecture/TD-03 re-classified as Renders in: frontend-runtime (Decisions Detail + Index patched).
- **IC-5** _(resolved_by marker_frontend_runtime)_ — TD portfolio-architecture/TD-04 re-classified as Renders in: frontend-runtime (Decisions Detail + Index patched).
- **IC-6** _(resolved_by marker_frontend_runtime)_ — TD portfolio-architecture/TD-05 re-classified as Renders in: frontend-runtime (Decisions Detail + Index patched).
- **IC-7** _(resolved_by marker_frontend_runtime)_ — TD portfolio-architecture/TD-06 re-classified as Renders in: frontend-runtime (Decisions Detail + Index patched).
- **IC-8** _(resolved_by marker_frontend_runtime)_ — TD portfolio-architecture/TD-07 re-classified as Renders in: frontend-runtime (Decisions Detail + Index patched).
- **IC-9** _(resolved_by marker_frontend_runtime)_ — TD portfolio-architecture/TD-08 re-classified as Renders in: frontend-runtime (Decisions Detail + Index patched).
- **IC-10** _(resolved_by marker_frontend_runtime)_ — TD portfolio-architecture/TD-09 re-classified as Renders in: frontend-runtime (Decisions Detail + Index patched).
- **AMB-1** _(resolved_by clarification)_ — v1 boundary chosen by the user. In v1: `/home`, `/whoami` (without the contact form; contact links instead), `/projects`, `/projects/{name}`; plus i18n, Sanity, GitHub build-time fetch, dev + prod pipelines, Storybook running locally. Deferred to later tasks: `/projects/{name}/{id}` demo page, the contact-form Worker, published Storybook, per-project action buttons. _Update: the boundary was later copied into the decisions doc's `scope_description`, so `context.md` `## Scope` now carries it._
- **MD-1** _(resolved_by portfolio-architecture/TD-11)_ — Testing strategy decided inline: Vitest + React Testing Library + MSW, unit and integration only, e2e deferred. New TD-11 appended to the decisions doc with libraries vitest, @testing-library/react, msw.
