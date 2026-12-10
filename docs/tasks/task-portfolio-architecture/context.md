---
kind: task
name: task-portfolio-architecture
sources_mtime:
  docs/decisions/technical-decisions-portfolio-architecture.md: "2026-12-10T15:15:16-03:00"
  docs/tasks/task-portfolio-architecture/library-refs.md: "2026-12-10T15:24:35-03:00"
---

# task-portfolio-architecture — Context

## Scope

> Initial architecture and first cut (v1) of the personal portfolio, derived from wireframe.excalidraw (Next/React static export, i18n, CMS, GitHub integration, npx CLI hero, GitHub Pages + is-a.dev). v1 delivers: routes /home, /whoami (without the contact form; contact links instead), /projects and /projects/{name}; i18n (en/pt); Sanity-backed content; GitHub data fetched at build; dev and prod pipelines; Storybook running locally; unit and integration tests. Deferred to later tasks: the /projects/{name}/{id} demo page, the contact-form Worker, published Storybook, per-project action buttons.

## Decisions Index

| Ref | Source | Scope | Topic | Status | Decision | Libraries | Renders in |
|-----|--------|-------|-------|--------|----------|-----------|------------|
| portfolio-architecture/TD-01 | ad-hoc | Frontend | Rendering and hosting model (static vs server) | decided | A | — | frontend-runtime |
| portfolio-architecture/TD-02 | ad-hoc | Frontend | Source of the hero "Editor" JSON (npx hiaguedes) | decided | A | — | frontend-runtime |
| portfolio-architecture/TD-03 | ad-hoc | Frontend | Content management (projects and free content) | decided | C | — | frontend-runtime |
| portfolio-architecture/TD-04 | ad-hoc | Frontend | Internationalization (English + Portuguese) | decided | A | — | frontend-runtime |
| portfolio-architecture/TD-05 | ad-hoc | Frontend | Design-system workbench (component visualization) | decided | A | — | frontend-runtime |
| portfolio-architecture/TD-06 | ad-hoc | Frontend | GitHub integration for projects (data and social preview) | decided | A | — | frontend-runtime |
| portfolio-architecture/TD-07 | ad-hoc | Frontend | Project demo page (IDE with Code and Terminal/UI) | decided | C baseline, A or D per project | — | frontend-runtime |
| portfolio-architecture/TD-08 | ad-hoc | Frontend | Per-project action buttons and feature flags | decided | A | — | frontend-runtime |
| portfolio-architecture/TD-09 | ad-hoc | Frontend | "Let's work together" contact form on a static host | decided | B | — | frontend-runtime |
| portfolio-architecture/TD-10 | ad-hoc | Repo-wide | Environments, domains and CI/CD (hiaguedes vs hiaguedes-dev) | decided | A | — | — |
| portfolio-architecture/TD-11 | ad-hoc | Frontend | Testing strategy (unit and integration; no e2e for now) | decided | A | vitest, @testing-library/react, msw | — |

_Source files:_

- portfolio-architecture — `docs/decisions/technical-decisions-portfolio-architecture.md` (scope_type: ad-hoc, related_phases: [])

## Decisions Detail

### portfolio-architecture/TD-01

**Recommendation:** the wireframe's constraints (GitHub Pages, CNAME, free) are all static-compatible, and the only static-hostile feature (contact form) has a cheap external fix; revisit B only if a feature truly needs a server.
**Renders in:** frontend-runtime
**Libraries:** —

### portfolio-architecture/TD-02

**Recommendation:** the panel is decorative and read-only, so build-time rendering avoids a client loading state and any change to the CLI repo, with the daily rebuild already planned for GitHub data (TD-06) keeping it fresh; B is the pick only if you want it live without a rebuild.
**Renders in:** frontend-runtime
**Libraries:** —

### portfolio-architecture/TD-03

**Recommendation:** Option C with Sanity as the default candidate — it satisfies "log in and change without committing", has the most generous free tier, and keeps content typed (Sanity schema, optionally validated with Zod at build); the schema-typed layer keeps a later switch to D (or another vendor) cheap. Trade-offs: rebuild latency of minutes, a studio that needs developer setup, and mobile editing unverified (test the Sanity Studio on your phone before committing). Choose D instead if phone editing and reusing Notion matter more than editor-side validation. Option A is now only a fallback/seed format.
**Renders in:** frontend-runtime
**Libraries:** —

### portfolio-architecture/TD-04

**Recommendation:** ecosystem fit with Next 16 and the static constraint is solvable with a client redirect at `/`; Option C is a legitimate choice if UI copy stays tiny.
**Renders in:** frontend-runtime
**Libraries:** —

### portfolio-architecture/TD-05

**Recommendation:** it is what the wireframe intended, and Storybook can be deployed alongside the site as a showpiece; the cost is heavier tooling and one more CI job (check Storybook's compatibility with Next 16 / Tailwind 4 at setup time). C remains the cheap fallback if the catalog stays tiny.
**Renders in:** frontend-runtime
**Libraries:** —

### portfolio-architecture/TD-06

**Recommendation:** static host plus a one-person repo list; curated images in content remain the source for the social preview (fallback to the generated card), avoiding reliance on an unofficial URL.
**Renders in:** frontend-runtime
**Libraries:** —

### portfolio-architecture/TD-07

**Recommendation:** Option C as the baseline for every project (terminal recordings generated reproducibly in CI, e.g. with VHS, so they do not rot), with Option A or D switched on per project through the action flags in TD-08 when a project is a good fit (JS/Node → A; Go CLI → D wasm; API → D deployed instance) — C is the only option that covers every language on a static host without extra infrastructure.
**Renders in:** frontend-runtime
**Libraries:** —

### portfolio-architecture/TD-08

**Recommendation:** the flags are really content attributes and the only "audience" is you across `dev`/`main`; B is worth it only if demoing feature-flag practice is itself a goal.
**Renders in:** frontend-runtime
**Libraries:** —

### portfolio-architecture/TD-09

**Recommendation:** own serverless endpoint (Cloudflare Worker or similar + email provider + Turnstile): full control of the data, budget-based routing and auto-reply, and the endpoint can itself be a showcased project; the accepted cost is a second deployable with secrets, CORS and rate limiting to maintain. This is the user's choice over the originally researched recommendation (Option A, a third-party form endpoint, the lowest-cost way to keep the form on a static host).
**Renders in:** frontend-runtime
**Libraries:** —

### portfolio-architecture/TD-10

**Recommendation:** it preserves the wireframe's two-domain model and keeps hosting identical between environments; if the extra token/repo is unwelcome, B is the next best.
**Libraries:** —

### portfolio-architecture/TD-11

**Recommendation:** it matches the Next docs' Vitest path and the fast feedback loop; the Node version bump is a one-time cost and the async-RSC limit applies to Jest equally.
**Libraries:** vitest, @testing-library/react, msw

## Inherited Decisions Detail

_No inherited TD details._

## Inherited Conventions

_No conventions inherited (no completed prior phases)._

## Inherited Deferred Capabilities

_No inherited deferred capabilities._

## UI Inventory

_Frontend-runtime only — no screen inventory needed for this phase.
Run /screen-inventory <arg> if a UI surface is added in a future revision._

## Non-UI / Deferred Capabilities

_None._

## Testing Requirements

### portfolio

_No testing guide available — layer requirements deferred to implementation._ (The existing `testing-guide-next-frontend` and `testing-guide-nestjs-project` skills belong to other projects and do not describe this one. Testing strategy is decided in `portfolio-architecture/TD-11`: Vitest + React Testing Library + MSW, unit and integration only, e2e deferred; run `/generate-test-guide` once the project is scaffolded.)
