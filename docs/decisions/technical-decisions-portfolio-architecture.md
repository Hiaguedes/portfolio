---
scope_type: ad-hoc
related_phases: []
status: decided
date: 2026-12-10
scope_description: "Initial architecture and first cut (v1) of the personal portfolio, derived from wireframe.excalidraw (Next/React static export, i18n, CMS, GitHub integration, npx CLI hero, GitHub Pages + is-a.dev). v1 delivers: routes /home, /whoami (without the contact form; contact links instead), /projects and /projects/{name}; i18n (en/pt); Sanity-backed content; GitHub data fetched at build; dev and prod pipelines; Storybook running locally; unit and integration tests. Deferred to later tasks: the /projects/{name}/{id} demo page, the contact-form Worker, published Storybook, per-project action buttons."
---

# Technical Decisions — Portfolio Architecture

_Subprojects in scope:_

- `portfolio/` (`projects/front/portfolio`) — the only subproject; greenfield, contains only `CLAUDE.md` and `wireframe.excalidraw`. All TDs below are Frontend or Repo-wide (CI/CD, domains); there is no backend and no Cross-layer contract (the `hiaguedes` CLI output is only displayed, see TD-02).

_Note:_ `docs/project-plan.md` does not exist, so there is no declared stack or phase list. This document is ad-hoc with `related_phases: []` (TDs use `Trigger:`). The `.claude/rules/next-frontend-*` rules are scoped to `next-frontend/**` and do **not** apply to this folder; the `testing-guide-next-frontend` skill targets that other project too.

## Wireframe reading (shared reference)

Routes: `/home` (hero: avatar, `Hiago Guedes @hiaguedes`, description, an "Editor" box showing the JSON printed by `npx hiaguedes`), `/whoami` (timeline 2020–2022 with experience/achievement/education, resume download, "Let's work together" contact form), `/projects` (card grid: image, name, tech icons, catchy description), `/projects/{name}` (title, description/values, social preview image, "Run project" button), `/projects/{name}/{id}` (IDE: Code | Terminal-or-UI).

Annotations: GitHub feeds `/projects`; CV lives on Notion; "open to more data (photos, experiences…)"; CMS for new projects and free content with localization (en + pt); i18n; feature flag for buttons (design system, Grafana board, sketches); ShadCN + Tailwind with themes/dark mode and the "Snow country" palette (`#D6DADF #C7CDD4 #9BA2AC #596068 #252A32`); release on `is-a.dev` via CNAME to GitHub Pages; `hiaguedes-dev` = development/test, `hiaguedes` = main.

Existing artifact: npm package `hiaguedes@2.0.5` (maintainer `hiaguedes`, repo `Hiaguedes/hiaguedes`) already prints a static `info.json` (name, avatar, blog `hiaguedes.github.io`, location, curriculum URL, socials, `company[]`). It has its own release flow (`version-type.txt` + GitHub Actions).

---

## TD-01: Rendering and hosting model (static vs server)

**Scope:** Frontend

**Trigger:** Wireframe fixes the host as GitHub Pages behind an `is-a.dev` CNAME, while also asking for CMS, i18n, contact form and GitHub data. The hosting model decides which of those are possible.

**Context:** Verified in Next docs (updated 2026-12-02): `output: 'export'` does **not** support Server Actions, Proxy, cookies, redirects/rewrites/headers, ISR, draft mode, intercepting routes, default image optimization, or dynamic routes without `generateStaticParams`. Cache Components must be off. Server Components and `force-static` GET route handlers (static JSON files) work. Latest: Next 16.5.1, React 19.3.1, Tailwind 4.3.5.

**Options:**

### Option A: Next.js static export on GitHub Pages
- `output: 'export'`; everything resolved at build; dynamic data (GitHub, CMS) fetched in RSC at build; changes ship by rebuild (push, cron, webhook).
- **Pros:** matches wireframe exactly; free; no runtime to operate; fast; keeps Next/RSC ergonomics.
- **Cons:** no server features (see Context); contact form needs an external endpoint (TD-09); needs custom image loader or `unoptimized`; every content change needs a build.

### Option B: Next.js with a server runtime (Vercel / Cloudflare), `is-a.dev` CNAME pointing there
- Full Next: ISR, Server Actions, Proxy, image optimization.
- **Pros:** form, i18n detection and revalidation come for free; content updates without full rebuild.
- **Cons:** deviates from wireframe (GitHub Pages); vendor coupling; the `-dev`/main split becomes provider-specific; more than a portfolio needs.

### Option C: Static site generator other than Next (Astro + React islands, or Vite SPA)
- **Pros:** lighter output, static is the native model (no feature that "doesn't work").
- **Cons:** wireframe says "React or Next"; Astro is a new stack for this repo's conventions; Next skills already available in this repo are lost. A plain Vite SPA emits a single `index.html`, so per-page link previews (Open Graph tags, e.g. when sharing on LinkedIn) and build-time data (TD-02, TD-06) would need a prerender layer or client-side fetching.

**Recommendation:** Option A — the wireframe's constraints (GitHub Pages, CNAME, free) are all static-compatible, and the only static-hostile feature (contact form) has a cheap external fix; revisit B only if a feature truly needs a server.

**Decision:** Option A — Next.js static export on GitHub Pages (user, 2026-12-10).
**Renders in:** frontend-runtime

---

## TD-02: Source of the hero "Editor" JSON (output of `npx hiaguedes`)

**Scope:** Frontend

**Trigger:** Wireframe: the home hero shows an "Editor" panel with "json vindo de `npx hiaguedes`". **User clarification (2026-12-10): that JSON is only printed as-is at the top of the home page — it is not translated, not integrated with any other part of the system, and shows whatever content the CLI currently has.** This supersedes the earlier reading of it as a shared data contract between site and CLI; timeline/whoami data comes from the CMS (TD-03) and is unrelated.

**Context:** The CLI package `hiaguedes` stays in its own repo (`Hiaguedes/hiaguedes`); it prints a bundled `info.json` and its workflow publishes to npm on every push to `main`. No schema, i18n or CLI change is needed. On the static host (TD-01) the only question is how the site obtains the current JSON: at build time or in the browser.

**Options:**

### Option A: Build-time fetch of the published `info.json`, rendered verbatim
- A Server Component fetches the file of the latest npm release through a CDN (e.g. `cdn.jsdelivr.net/npm/hiaguedes@latest/info.json` — **verify** URL behaviour) or the raw file on the CLI repo's `main`, and prints it in the Editor panel. Refreshed by the site's rebuilds (cron from TD-06, CMS webhook, push).
- **Pros:** no client request, no layout shift, no change to the CLI repo; matches exactly what `npx hiaguedes` prints when the npm release is the source.
- **Cons:** the panel is as fresh as the last build; build depends on the URL being reachable (needs a fallback so the build does not fail).

### Option B: Client-side fetch at runtime from the same URL
- The Editor component fetches on mount.
- **Pros:** always current, independent of rebuilds.
- **Cons:** loading state or flash in the hero; depends on third-party availability and CDN caching in every visit; needs an error fallback.

### Option C: Depend on the `hiaguedes` npm package and import its `info.json`
- **Pros:** versioned and reproducible; offline builds; shows what that release prints.
- **Cons:** the CLI (with its `typescript` dependency) enters the site's dependency tree; refreshing needs a dependency bump (Renovate/Dependabot or manual).

### Option D: Vendored snapshot file in the portfolio repo
- **Pros:** simplest; zero network.
- **Cons:** manual copy that drifts from the real CLI output.

**Recommendation:** Option A — the panel is decorative and read-only, so build-time rendering avoids a client loading state and any change to the CLI repo, with the daily rebuild already planned for GitHub data (TD-06) keeping it fresh; B is the pick only if you want it live without a rebuild.

**Decision:** Option A — build-time fetch of the published `info.json`, rendered verbatim (user, 2026-12-10).
**Renders in:** frontend-runtime

---

## TD-03: Content management (projects and free content)

**Scope:** Frontend

**Trigger:** Wireframe: "CMS to insert new projects" and "CMS: handling free content, localization".

**Context:** Depends on TD-01 (static). **User requirement (2026-12-10): content must be dynamic — edited through a service you log into, without committing each time. Editing from a phone is a nice-to-have, not required for v1.** That rules out hand-edited files as the primary workflow. On a static host (TD-01), an edit goes live after a rebuild (webhook → GitHub `repository_dispatch` → Actions, typically minutes), not instantly. Sanity Free (checked on its pricing page; third-party sources differ slightly): 20 seats, 10k documents, 2 webhooks, hard caps with no pay-as-you-go; locales are free but field-level localization consumes attribute limits while document-level localization consumes the document quota. Contentful Free: 2 locales (exactly en + pt), hard-capped, steep paid jump. Storyblok Free: 1 seat. None of the sources tested editing on a phone. **User (2026-12-10): free-tier limits are acceptable (no other users, small content volume); a Docker container for the CMS and Storybook is a nice-to-have, not required.** Per Sanity docs, Studio is a static React SPA (`sanity build`, any static host with SPA fallback; can also be hosted by Sanity via `sanity deploy`, pricing not stated in that page) so it can run in a container for local development; the Content Lake (the data) is Sanity's hosted service, and the docs consulted do not describe self-hosting it. A fully self-hosted CMS in Docker (Strapi, Payload, Directus plus a database) would need an always-on host reachable from CI and from a phone, which conflicts with the free/static setup unless you already run a server or VPS.

**Options:**

### Option A: Git-based typed content (MDX/JSON/YAML) validated by Zod, via Velite (0.4.0) or Content Collections (0.2.2)
- Content in the repo, per-locale files/fields, type-safe imports; a PR (or direct commit on `dev`) is the "CMS".
- **Pros:** no external service; versioned; works offline; native to static export; preview = `dev` deployment.
- **Cons:** no editing UI; both libs are pre-1.0; editing from a phone is clumsy.

### Option B: Git-backed CMS UI (Keystatic 0.6.10)
- Admin UI that commits to the repo.
- **Pros:** UI on top of Option A's files; content stays in git.
- **Cons:** its admin needs server route handlers, which conflicts with `output: 'export'` (would need the admin run locally or deployed separately — **verify before choosing**); pre-1.0.

### Option C: Headless SaaS (Sanity, Contentful) fetched at build + webhook to rebuild
- **Pros:** polished editing UI, assets/photos hosting, built-in localization patterns.
- **Cons:** external dependency and account; build needs a token; content is outside git; most infrastructure for a one-person site.

### Option D: Notion as CMS (`@notionhq/client` 5.35.0) read at build
- Database per content type; the build maps rows to the typed content models; a webhook/cron or manual button triggers the rebuild.
- **Pros:** you already keep the CV on Notion; its mobile app gives phone editing today; no new account.
- **Cons:** free-form pages map poorly to typed fields (validation errors surface at build, not while editing); localization needs a convention (one row per locale); Notion API token in CI; a Notion outage or schema rename breaks the build.

**Recommendation:** Option C with Sanity as the default candidate — it satisfies "log in and change without committing", has the most generous free tier, and keeps content typed (Sanity schema, optionally validated with Zod at build); the schema-typed layer keeps a later switch to D (or another vendor) cheap. Trade-offs: rebuild latency of minutes, a studio that needs developer setup, and mobile editing unverified (test the Sanity Studio on your phone before committing). Choose D instead if phone editing and reusing Notion matter more than editor-side validation. Option A is now only a fallback/seed format.

**Decision:** Option C — Sanity (free plan) with a webhook-triggered rebuild (user, 2026-12-10). Follow-ups: editing from a phone is a nice-to-have, to be validated after v1 (user); choose document-level vs field-level localization for en/pt when modelling.
**Renders in:** frontend-runtime

---

## TD-04: Internationalization (English + Portuguese)

**Scope:** Frontend

**Trigger:** Wireframe: "i18n for localization", content in English and Portuguese.

**Context:** With static export there is no Proxy, so locale detection and "optional prefix" routing (`/` vs `/pt`) cannot run server-side. Verified in next-intl docs: `[locale]` segment + `generateStaticParams` makes routes static; `setRequestLocale` is the legacy path, and `next/root-params` (Next ≥ 16.3) removes the need for it. next-intl 4.17.2.

**Options:**

### Option A: next-intl with always-prefixed routes (`/en/…`, `/pt/…`)
- UI strings via messages, content via TD-03 per-locale fields. Root `/` is a tiny static page that redirects client-side by `navigator.language`.
- **Pros:** de-facto standard for App Router; static-friendly with `[locale]` + `generateStaticParams`; typed messages.
- **Cons:** the Proxy-based detection shown in its docs is unavailable, so the redirect is client-side (flash/SEO caveat for `/`); prefix on every URL.

### Option B: Paraglide JS (compile-time, tree-shaken messages)
- **Pros:** smaller bundles; type-safe; fewer runtime deps.
- **Cons:** less Next App Router adoption; fewer examples for static export; new tool to learn.

### Option C: Hand-rolled dictionaries + `[lang]` segment
- **Pros:** no dependency; sufficient for two locales and a small UI.
- **Cons:** you rebuild plurals/formatting/typing; hard to scale if a third locale arrives.

**Recommendation:** Option A — ecosystem fit with Next 16 and the static constraint is solvable with a client redirect at `/`; Option C is a legitimate choice if UI copy stays tiny.

**Decision:** Option A — next-intl, always-prefixed `/en` and `/pt` routes, client-side redirect at `/` (user, 2026-12-10).
**Renders in:** frontend-runtime

---

## TD-05: Design-system workbench (component visualization)

**Scope:** Frontend

**Trigger:** Wireframe: "Design system — ShadCN / Tailwind — component visualization with …" (text cut off in the file) plus themes and dark mode.

**Context:** shadcn + Tailwind v4 CSS-variable tokens + `next-themes` (0.4.6) is the stack idiom (not a TD). The palette is a 5-stop neutral ramp ("Snow country"). The orange in the reference image is only an example of an emphasis colour — **no accent is decided** (user, 2026-12-10); define one highlight token later. The wireframe's cut-off text "component visualization with …" was confirmed by the user as **Storybook**. **No Figma for now** (user, 2026-12-10): tokens are defined in code (Tailwind v4 `@theme`/CSS variables), and the repo's `figma-apply-tokens-tailwind-v4` skill does not apply. Docker for Storybook is a nice-to-have (it is a static build / dev server, so a simple Node container works).

**Options:**

### Option A: Storybook (11.0.4)
- **Pros:** standard; docs, a11y and visual states per component; deployable as a sub-path and itself a portfolio showpiece.
- **Cons:** heaviest tooling; slower install/build; extra CI job.

### Option B: Ladle (5.1.1)
- **Pros:** Vite-based, fast, CSF-compatible stories.
- **Cons:** far smaller ecosystem and addons; Next-specific quirks (RSC, `next/image`) need workarounds.

### Option C: In-app `/design` route (living style guide), excluded from production by a flag
- **Pros:** no extra tool; real Next environment; trivial theme switching.
- **Cons:** manual upkeep; no isolated states/docs; a prod-exclusion rule must be maintained.

**Recommendation:** Option A — it is what the wireframe intended, and Storybook can be deployed alongside the site as a showpiece; the cost is heavier tooling and one more CI job (check Storybook's compatibility with Next 16 / Tailwind 4 at setup time). C remains the cheap fallback if the catalog stays tiny.

**Decision:** Option A — Storybook (intent confirmed by user, 2026-12-10: "exatamente" to the Storybook reading of the wireframe note).
**Renders in:** frontend-runtime

---

## TD-06: GitHub integration for projects (data and social preview)

**Scope:** Frontend

**Trigger:** Wireframe arrow from GitHub to `/projects` and a "Social preview image" on the project page.

**Context:** Static host (TD-01). GitHub REST is 60 req/h per IP unauthenticated; authenticated in CI is far higher. The REST API does not expose a repo's custom social preview image (**verify**); `opengraph.githubassets.com/<hash>/<owner>/<repo>` generates a card but is an undocumented-contract URL. Octokit: `@octokit/rest` 22.0.1.

**Options:**

### Option A: Build-time fetch with a CI token; snapshot merged with curated content; scheduled rebuild
- RSC fetches repo metadata (stars, languages, topics, README) at build; daily cron + push rebuilds.
- **Pros:** no rate limit exposure, SEO-friendly, no client JS; token never reaches the browser.
- **Cons:** data is as stale as the last build; needs a CI secret and a cron workflow.

### Option B: Client-side runtime fetch (unauthenticated)
- **Pros:** always fresh; no build coupling.
- **Cons:** 60 req/h/IP rate limit breaks the grid for visitors behind shared IPs; layout shift; no SEO; empty page if API is down.

### Option C: Hybrid — build-time snapshot as above plus client refresh for volatile fields (stars)
- **Pros:** SEO and freshness.
- **Cons:** two code paths and rate-limit handling for a cosmetic gain.

**Recommendation:** Option A — static host plus a one-person repo list; curated images in content remain the source for the social preview (fallback to the generated card), avoiding reliance on an unofficial URL.

**Decision:** Option A — build-time fetch with a CI token, scheduled daily rebuild (user, 2026-12-10).
**Renders in:** frontend-runtime

---

## TD-07: Project demo page (`/projects/{name}/{id}` — "IDE" with Code and Terminal/UI)

**Scope:** Frontend

**Trigger:** Wireframe: "Run project" button leads to an IDE view with a code panel and a "Terminal or UI" panel.

**Context:** Your stack includes Go and NestJS, which cannot run in a browser sandbox. **User clarification (2026-12-10): `{id}` is only a URL separator for the run page, and the page is run-only (no editing).** Treat `{id}` as a demo slug declared in the project's content (a project may have several demos); static export requires every `{id}` known at build via `generateStaticParams`. Embedding Node-in-browser (`@webcontainer/api` 1.6.4) requires cross-origin isolation headers, which GitHub Pages cannot set (service-worker workarounds exist — **verify**); StackBlitz's own embed (`@stackblitz/sdk` 1.11.1) avoids this by running on their origin. Commercial/licensing terms of WebContainers must be checked.

**Options:**

### Option A: StackBlitz embed (SDK/iframe) opened from the GitHub repo
- **Pros:** real runnable project with terminal, zero infra; no headers needed on our side.
- **Cons:** JS/Node projects only; third-party iframe/branding; load weight; availability outside our control.

### Option B: Sandpack (`@codesandbox/sandpack-react` 2.20.0)
- **Pros:** in-page editor + live preview; no isolation headers; themable.
- **Cons:** client bundler for web UIs, no real terminal; demos must be repackaged as sandbox templates.

### Option C: Static read-only viewer (Shiki + file tree built from the repo at build) with a recorded terminal (asciinema-style) and/or iframe of the deployed UI
- **Pros:** works for any language (Go, NestJS); fast; fully static; no third-party runtime.
- **Cons:** not interactive; recordings must be produced and kept up to date per project.

### Option D: Real execution per project — Go compiled to WebAssembly in-page, or a deployed instance
- CLI/logic-style Go programs are built with `GOOS=js GOARCH=wasm` (or TinyGo for smaller output) and run in the browser with stdout streamed to a terminal component (xterm.js). Web/API projects (Go or NestJS) run on a free-tier host (Fly.io, Render, Cloud Run) and the page embeds their UI or a Swagger view. Not tested here — **verify** per project.
- **Pros:** real execution; Go-wasm keeps the site fully static.
- **Cons:** wasm has no real sockets, filesystem or database, so it only fits CLI/algorithm-style projects and needs a JS shim + build step each; deployed instances may sleep, cost money and need upkeep per project. Most work per project.

**Recommendation:** Option C as the baseline for every project (terminal recordings generated reproducibly in CI, e.g. with VHS, so they do not rot), with Option A or D switched on per project through the action flags in TD-08 when a project is a good fit (JS/Node → A; Go CLI → D wasm; API → D deployed instance) — C is the only option that covers every language on a static host without extra infrastructure.

**Decision:** Option C as the baseline for every project, with Option A or D enabled per project (user, 2026-12-10).
**Renders in:** frontend-runtime

---

## TD-08: Per-project action buttons and feature flags

**Scope:** Frontend

**Trigger:** Wireframe: "Feature flag to control buttons — example for buttons, design system, grafana board, sketches."

**Context:** Static host: no runtime flag evaluation on the server. Buttons are per-project capabilities (run, Grafana board, sketches, design system), and `dev` vs `main` environments (TD-10) may show unfinished ones.

**Options:**

### Option A: Declarative per-project `actions` in content + build-time environment gate
- Each project lists its actions with an `enabled`/`stage` field; the build env (`dev` vs `prod`) decides what renders.
- **Pros:** flags live with the data they affect; typed by the content schema (TD-03); no service; dev site previews unfinished features.
- **Cons:** toggling requires a rebuild/deploy; no per-visitor targeting.

### Option B: Runtime flag service (GrowthBook 2.2.0 / OpenFeature)
- **Pros:** toggle without deploy; gradual rollout; a legitimate showpiece for the portfolio.
- **Cons:** external service/SDK in a static site; flash of un-flagged UI; overkill for one operator.

### Option C: Global `NEXT_PUBLIC_*` env flags only
- **Pros:** trivial.
- **Cons:** global, not per-project; flags diverge from content; many env keys across CI.

**Recommendation:** Option A — the flags are really content attributes and the only "audience" is you across `dev`/`main`; B is worth it only if demoing feature-flag practice is itself a goal.

**Decision:** Option A — declarative per-project actions in content (Sanity) + build-environment gate (user, 2026-12-10).
**Renders in:** frontend-runtime

---

## TD-09: "Let's work together" contact form on a static host

**Scope:** Frontend

**Trigger:** Wireframe includes a contact section; the reference image shows Name, Email, Budget select, Message, Submit.

**Context:** Server Actions and API routes are unavailable under TD-01-A. The form needs an external receiver and spam protection.

**Options:**

### Option A: Third-party form endpoint (Formspree, Web3Forms, etc.)
- Plain `fetch` POST to their URL; they email you.
- **Pros:** zero infra; minutes to ship; built-in spam filtering.
- **Cons:** third-party holds the data; free-tier limits; branding/limits on custom fields.

### Option B: Own serverless endpoint (Cloudflare Worker or similar + Resend + Turnstile)
- **Pros:** full control (budget routing, templates, auto-reply); data stays yours.
- **Cons:** a second deployable with secrets, CORS and rate limiting to maintain.

### Option C: No form — `mailto:` and social links
- **Pros:** no infra; no spam surface.
- **Cons:** lower conversion; "Budget" field from the design is dropped.

**Recommendation:** Option B — own serverless endpoint (Cloudflare Worker or similar + email provider + Turnstile): full control of the data, budget-based routing and auto-reply, and the endpoint can itself be a showcased project; the accepted cost is a second deployable with secrets, CORS and rate limiting to maintain. This is the user's choice over the originally researched recommendation (Option A, a third-party form endpoint, the lowest-cost way to keep the form on a static host).

**Decision:** Option B — own serverless endpoint (user, 2026-12-10; differs from the recommendation, which was A). Consequences to plan: a second deployable (e.g. a Cloudflare Worker in this repo, deployed by Actions with an API token), secrets, CORS limited to the two site origins, Turnstile for spam, and an email provider (Resend). Sending from a custom `@…is-a.dev` address would need DKIM/SPF DNS records via the is-a.dev register PR (TXT is an allowed record type; whether it is accepted for this purpose is unverified); the provider's test sender, which as far as I know only delivers to the account owner's own address, may be enough for a notify-yourself form — verify. **Email-sender choice is deferred to implementation (user).** **Deployment of the Worker is documented as its own pipeline artifact in TD-10** (separate job, own secrets, origins allowed per environment).
**Renders in:** frontend-runtime

---

## TD-10: Environments, domains and CI/CD (`hiaguedes` vs `hiaguedes-dev` on is-a.dev)

**Scope:** Repo-wide

**Trigger:** Wireframe: release on `is-a.dev` with a CNAME to GitHub Pages; `hiaguedes-dev` = development/test, `hiaguedes` = main.

**Context:** A GitHub repo serves one Pages site, so two environments cannot both be Pages of one repo. Verified in docs.is-a.dev: each subdomain is a PR adding `domains/<name>.json` to `is-a-dev/register` with `owner.username` and `records`; CNAME is an allowed record type; labels are lowercase alphanumeric, dashes allowed (not consecutive) — so `hiaguedes` and `hiaguedes-dev` are valid names and no per-user limit is stated. For GitHub Pages the guide says: CNAME value `<github-username>.github.io`, and set the Pages custom domain **only after the register PR is merged** (before that it can error), then enable Enforce HTTPS. **User decision (2026-12-10): the sites are served at `hiaguedes.is-a.dev` / `hiaguedes-dev.is-a.dev`, not at `github.io`; the old `hiaguedes.github.io` repo will be deleted and its URL left unused.** The CNAME target is the account host, so each environment's Pages repo is a normal project repo with a custom domain; the guide does not require a `username.github.io` repo to exist. At cut-over update the `blog` field in the CLI's `info.json` and README (it still points to `hiaguedes.github.io`), and delete the old repo only after the new site is live. Open question: which repo hosts the **source** (this folder lives inside the `personal-ai-projects` workspace, which has no GitHub remote configured here). CLAUDE.md rule: never commit on `main`, work on `dev` or branches.

**Options:**

### Option A: One source repo, two Pages targets (main → repo A Pages, dev → second repo's Pages) via Actions
- Actions build both branches with environment-specific env (base URL, flags) and push to the target repos using a deploy key/token.
- **Pros:** dev matches prod hosting quirks (basePath, 404, trailing slash); all GitHub; branch model from CLAUDE.md maps directly.
- **Cons:** an extra repo and a deploy token to manage; two CNAME registrations.

### Option B: Prod on GitHub Pages; dev/PR previews on another host (Cloudflare Pages / Netlify)
- **Pros:** per-PR preview URLs; no second repo.
- **Cons:** dev ≠ prod host, so static-hosting bugs can slip; second provider account; `-dev` CNAME points elsewhere.

### Option C: Single environment (prod); test locally and with PR build checks only
- **Pros:** simplest; one domain.
- **Cons:** no deployed test environment, contradicting the wireframe; flags in TD-08 lose their purpose.

**Recommendation:** Option A — it preserves the wireframe's two-domain model and keeps hosting identical between environments; if the extra token/repo is unwelcome, B is the next best.

**Decision:** Option A — one source, two GitHub Pages target repos (prod and dev), built per branch by GitHub Actions (user, 2026-12-10). **Source repo (user, 2026-12-10): the portfolio gets its own GitHub repository; `personal-ai-projects` stays orchestration-only (agents and skills).** Whether that repo also serves as the prod Pages target (leaving only a second repo for dev) or both Pages are separate repos is left for implementation. **Pipeline artifacts:** (1) prod site, (2) dev site, (3) the contact-form Worker from TD-09 (separate job, own Cloudflare token and secrets, CORS per environment origin), (4) Storybook build if published. **Go-live plan (user):** the cut-over is a marketing moment, a before/after for LinkedIn. Capture the current blog (screenshots, and an archive copy) while it is still up; the new site can be built on `hiaguedes-dev.is-a.dev` meanwhile; register `hiaguedes.is-a.dev` ahead of launch (it does not touch the old `github.io` site, and the register PR review time is unknown) and only switch the custom domain and delete the old repo on launch day after the new site is verified live.

---

## TD-11: Testing strategy (unit and integration; no e2e for now)

**Scope:** Frontend

**Trigger:** plan-validate MD-1 — the task implies a test strategy (static-export Next site, build-time data fetching, a Worker, Storybook) but no TD decided it and no testing-guide skill exists for this project.

**Context:** User decision (2026-12-10): unit and integration tests only; no e2e for now. Next docs (checked 2026-12-10): Vitest does not support `async` Server Components and recommends e2e for them, so build-time data fetching (Sanity, GitHub, the CLI `info.json`) must live in plain async functions that are testable on their own, with components receiving data as props. Vitest 5 and jsdom 31 need Node.js 24.15+ (Node 24 line) per the same doc; the development environment currently runs Node 22.6. Navigation and pending-state behavior cannot be verified in jsdom — deferred with e2e.

**Options:**

### Option A: Vitest + React Testing Library + MSW
- Unit/component tests with Vitest + Testing Library; integration tests exercise the data modules against MSW handlers that simulate Sanity, GitHub and the Worker.
- **Pros:** fast, ESM-native, matches the Next docs' Vitest guide; MSW keeps integration tests offline and deterministic.
- **Cons:** no async Server Component rendering (structure code around it); needs Node 24.15+ for Vitest 5.

### Option B: Jest + React Testing Library + MSW
- Same layers via `next/jest`.
- **Pros:** first-party Next support; runs on Node 22.
- **Cons:** same async Server Component limitation; heavier config and weaker ESM story.

**Recommendation:** Option A — it matches the Next docs' Vitest path and the fast feedback loop; the Node version bump is a one-time cost and the async-RSC limit applies to Jest equally.

**Decision:** Option A — Vitest + React Testing Library + MSW; unit and integration only, e2e deferred (user, 2026-12-10).
**Libraries:** vitest, @testing-library/react, msw

---

## Decisions Summary

| ID | Scope | Decision | Recommendation | Choice |
|----|-------|----------|---------------|--------|
| TD-01 | Frontend | Rendering and hosting model | A — Next static export on GitHub Pages | A |
| TD-02 | Frontend | Source of the hero Editor JSON (`npx hiaguedes` output) | A — build-time fetch of the published `info.json`, rendered verbatim | A |
| TD-03 | Frontend | Content management | C — headless CMS (Sanity candidate) + webhook rebuild; D (Notion) if phone editing wins | C — Sanity |
| TD-04 | Frontend | Internationalization | A — next-intl, always-prefixed routes | A |
| TD-05 | Frontend | Design-system workbench | A — Storybook (intent confirmed by user) | A |
| TD-06 | Frontend | GitHub integration | A — build-time fetch + scheduled rebuild | A |
| TD-07 | Frontend | Project demo page / IDE | C baseline + A/D per project | C + A/D per project |
| TD-08 | Frontend | Per-project buttons / feature flags | A — declarative content + build-env gate | A |
| TD-09 | Frontend | Contact form on static host | A — third-party form endpoint | B — own serverless endpoint |
| TD-10 | Repo-wide | Environments, domains, CI/CD | A — one repo, two Pages targets | A |
| TD-11 | Frontend | Testing strategy (unit and integration) | A — Vitest + Testing Library + MSW | A |
