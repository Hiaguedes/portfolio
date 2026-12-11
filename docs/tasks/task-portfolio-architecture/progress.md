# task-portfolio-architecture — Progress

**Status:** in_progress
**SIs:** 15/17 completed

### SI-1 — Rendering and hosting model (Setup)
- **Status:** completed
- **Tests:** no tests (Setup SI; smoke-gated by AC)
- **Observations:**
  - Scaffolded with `create-next-app@latest` (Next 16.5.1, React 19.3.1, Tailwind 4.3.3, ESLint 10) into a temp dir and copied into the portfolio folder; `docs/`, `CLAUDE.md` and `wireframe.excalidraw` untouched. Package renamed to `portfolio`.
  - `next.config.ts`: `output: "export"`, `images: { unoptimized: true }` (default `next/image` loader needs a server), `trailingSlash: true` (GitHub Pages friendly). Removed the template's `cacheComponents` and `partialPrefetching`: Next 16.5.1 refuses `cacheComponents` with `output: "export"` (build error reproduced and fixed).
  - Build verified on Node v24.24.0: `npm run build` passes; `out/` has `index.html`, `404.html` and static assets, no server artifacts shipped.
  - Dev: `next dev` reported `Ready in 7.4s` with no errors. The HTTP 200 probe timed out because the first compile of `/` is slow on this WSL path (build itself took ~2.7 min), so the page itself was not confirmed to render in dev.
  - Warning seen in dev: Next inferred the workspace root as `/mnt/c/Users/hiago` because of a stray lockfile there. Not blocking; `turbopack.root` could silence it later.
  - Nothing committed. Work is on `main` per the user's decision; a dedicated project branch will be created later.

### SI-2 — Testing strategy (Setup)
- **Status:** completed
- **Tests:** no tests (Setup SI); AC checks: `npm test` passes 1/1 smoke test; unmocked request fails the test (verified with a temporary test, removed afterwards)
- **Observations:**
  - Installed exact-pinned `vitest@5.1.2`, `@testing-library/react@16.3.3`, `msw@3.0.10`; plus `jsdom@31.1.0`, `@testing-library/dom@10.4.2` (RTL peer), `@vitejs/plugin-react@6.3.1`.
  - `npm install` of vitest/msw failed with ERESOLVE: vite's optional peer needs `@types/node ^20.19.0 || >=22.12.0` and the scaffold pinned `^20`. Fixed by pinning `@types/node` to `24.19.5` (matches the Node 24 target).
  - Node: `.nvmrc` = `24`; `package.json` `engines.node` = `>=24.15`. Tool shell default Node is v22.6.0, so runs use `nvm use 24`.
  - msw 3.0.10 confirmed to use `onUnhandledFrame` (checked in installed types); setup file uses that name.
  - `vitest.config.mts` (not `.ts`) to avoid Vite's CJS/ESM config warning, since `package.json` has no `"type": "module"`.
  - Added `cleanup()` in `afterEach` in `vitest.setup.ts`: RTL's auto-cleanup needs globals, which are off (per library-refs.md).
  - `src/test/smoke.test.tsx` renders a small component with RTL. Assertion uses `toBeTruthy()` because `@testing-library/jest-dom` is not installed (not in TD-11).
  - Typecheck `npx tsc --noEmit` passes.
  - Nothing committed.

### SI-3 — Internationalization (Setup)
- **Status:** completed
- **Tests:** no tests (Setup SI); AC checks: `npm run build` emits `out/en/index.html` and `out/pt/index.html` as static routes; each page has the right `lang` and text (`Portfolio` / `Portfólio`, `Welcome` / `Bem-vindo`)
- **Observations:**
  - Library: `next-intl@4.17.2` (exact pin). Context7 `/amannn/next-intl` docs used for the static-export path: no middleware, locale prefix mandatory, `setRequestLocale` in every layout and page, `createNextIntlPlugin` in `next.config.ts`.
  - Routing: `src/i18n/routing.ts` (`locales: ['en','pt']`, `defaultLocale: 'en'`, `localePrefix: 'always'`). `src/i18n/request.ts` loads `messages/{locale}.json`.
  - Layouts: `src/app/layout.tsx` is a pass-through root (required by next-intl when a root page exists); `html lang` and fonts/globals moved to `src/app/[locale]/layout.tsx`, which validates the locale with `hasLocale` and runs `generateStaticParams`.
  - `/` redirect: client-side in `src/app/page.tsx`, using the first supported browser language (default `en`). The redirect logic is in the built JS chunk (`navigator.languages`); the actual browser redirect is not exercised here (no browser run), so it is only confirmed by code and bundle.
  - Placeholder `src/app/[locale]/page.tsx` is only for SI-3's AC; the real `/home` replaces it in SI-12.
  - Next 16.5.1 + `output: export` accepted with `next-intl` plugin; the earlier `cacheComponents` removal still holds.
  - Nothing committed.

### SI-4 — Internationalization (Verification)
- **Status:** completed
- **Tests:** 8 passing across 3 files (`npm test`): `src/i18n/messages.test.tsx` (3 unit: en text, pt text, en/pt key parity), `src/i18n/root-redirect.test.tsx` (4 integration: pt-BR → `/pt/`, en-GB → `/en/`, unsupported → default `/en/`, always a locale-prefixed route), `src/test/smoke.test.tsx` (1, from SI-2)
- **Observations:**
  - Redirect test failure requirement checked by mutation: replacing the redirect target with `"/"` makes the redirect tests fail; `src/app/page.tsx` restored byte-identical afterwards (diff confirmed).
  - The `messages.test.tsx` renders a local `HomeHeading` that uses the same keys as the placeholder page, not the async server page itself (async RSC is not testable with Vitest per library-refs.md; the page is covered by the static build in SI-3).
  - Config change needed for tests to import `@/…`: `vitest.config.mts` now has `resolve.alias['@']` pointing at `./src`, since Vitest does not read tsconfig `paths` by default.
  - Test files use `toBeTruthy()` (no jest-dom in the stack, same as SI-2).
  - Nothing committed.

### SI-5 — Content management (Setup)
- **Status:** completed (final status is in the "SI-5 completed (webhook live)" block at the end of this section)
- **Tests:** 15 passing across 4 files (`npm test`), including the new `src/content/content.test.ts` (7 tests: typed projects and whoami, rejects malformed localized summary, rejects bad repo URL and bad contact link, query shape, env guard for the fetcher)
- **Observations:**
  - Installed exact-pinned `sanity@7.0.0` (Studio), `@sanity/client@8.18.0`, `zod@4.6.7`.
  - Schema in `sanity/schemaTypes/index.ts`: `localeString` (en/pt required), `project` (name, slug, summary, stack, repoUrl, order), `whoami` singleton (intro, timeline, contactLinks). Studio config in `sanity/sanity.config.ts`, project id and dataset read from env (`SANITY_STUDIO_PROJECT_ID`, `SANITY_STUDIO_DATASET`).
  - Access layer: `src/content/schema.ts` (zod schemas, typed `Project` and `Whoami`), `src/content/fetchers.ts` (GROQ queries and parsing; the fetcher is injected so tests need no network), `src/content/client.ts` (real `@sanity/client` fetcher, `apiVersion` hard-coded `2025-02-06`, `useCdn: false`, fails fast without `NEXT_PUBLIC_SANITY_PROJECT_ID`).
  - `.env.example` added; real `.env.local` is not committed.
  - Typecheck `npx tsc --noEmit` passes.
  - Not done, depends on the user: (1) create the Sanity project (sanity.io/manage) and provide the project id, so the Studio can be opened and content published (AC 1 and AC 2 against real data); (2) configure the Sanity webhook that triggers a build on publish (AC 3). The webhook target (GitHub Actions dispatch or similar) and its token are not created here.
  - Phone editing of the Studio stays an open point (TD-03).
  - Nothing committed.
- **SI-5 update (Sanity project connected):**
  - Sanity project: name `portfolio-cms`, project id `gx84p4vs`, dataset `production` (provided by the user). Id is not secret; `.env.local` created with it and is git-ignored. `.env.example` left blank.
  - Studio config moved to the repo root (`sanity.config.ts`, `sanity.cli.ts`) because Sanity CLI v7 does not accept `--config`. Schema stays in `sanity/schemaTypes/`.
  - Added `styled-components@6.7.0` (exact), a required peer of `sanity@7.0.0` (declared `^6.7.0`); without it `sanity dev` fails to start.
  - AC 1 partial: `npx sanity dev --port 3333` starts and serves HTTP 200 at `http://localhost:3333`. Creating and publishing a project and a `/whoami` document in the browser was NOT done here (requires the user's Sanity login).
  - AC 2 not verified against real content: the dataset is empty (`count(*)` = 0; `*[_type=="whoami"][0]` returns `null`). The `getWhoami` parser rejects `null`, so a build will fail until a `whoami` document is published. Decision pending: keep strict, or let `/whoami` render a fallback when the document is missing.
  - AC 3 (webhook that triggers a build on publish) not done: it needs the production repository and a token for the build trigger, both still undecided (the git repo at the workspace root is not a clean project repo yet).
  - SI-5 stays `in_progress`; not counted as completed.
- **SI-5 update (live check):**
  - User created and published a `whoami` document in `gx84p4vs`/`production`. Its `intro` is filled (en/pt); `timeline` and `contactLinks` were never filled, so Sanity returns `null` for them.
  - Schema fix: `null` array fields are treated as empty lists (`emptyIfNull` in `src/content/schema.ts`). Test added (16 passing total). Reason: this is Sanity's behavior for unfilled fields, not a business rule.
  - Live check with the real fetcher: `getWhoami` parses the published document (temporary test, removed afterwards).
  - No `project` document exists yet (0), so the live project path is not verified.
  - AC 1: the Studio runs locally at `http://localhost:3333` and the user has published content, so this is satisfied by the user's action. AC 2: `whoami` verified live; projects pending. AC 3 (webhook): still not done.
  - Still `in_progress`, not counted as completed.
- **SI-5 update (projects live):**
  - User published one `project` (`Portfolio`, slug `portfolio`, stack Next.js/Typescript, order 1, no repo URL).
  - Live check failed first: Sanity sends `repoUrl: null` for an empty url field and the schema rejected it. Fixed with `z.url().nullish()`; test added.
  - Live check with the real fetcher now passes for projects and whoami (temporary test, removed). Suite: 17 passing, typecheck passes.
  - AC 1 satisfied (Studio runs, content published). AC 2 satisfied for the current dataset (projects and whoami parse). AC 3 (webhook that rebuilds on publish) still NOT done: needs the production repo and build-trigger token, decision pending.
  - Still `in_progress` because of AC 3.
- **SI-5 completed (webhook live):**
  - GitHub repo `Hiaguedes/portfolio`: `main` now has the new project (PR #1 replaced the old app; PR #2 merged `feat/portfolio-v1` with `.github/workflows/rebuild.yml`).
  - Repo variable `NEXT_PUBLIC_SANITY_PROJECT_ID=gx84p4vs` set.
  - Sanity webhook `github-rebuild` (project portfolio-cms) POSTs to `https://api.github.com/repos/Hiaguedes/portfolio/dispatches` with `event_type: sanity-publish`, filtered to `project` and `whoami`, auth by a fine-grained PAT (Contents read/write, expires ~2027-12-10; stored only in the Sanity webhook header).
  - Verified: a manual `repository_dispatch` run succeeded on `main`, and a run created after a user publish in the Studio also succeeded (`repository_dispatch`, 20:32:13 UTC).
  - AC 1, AC 2 and AC 3 met. SI-5 completed.
  - Deploy to GitHub Pages is NOT in this workflow yet; it belongs to SI-15 (needs the basePath decision).

### SI-6 — Content management (Verification)
- **Status:** completed
- **Tests:** 20 passing across 5 files (`npm test`): `src/content/content.test.ts` (unit: 7 tests, typed values and malformed rejection) and `src/content/content.integration.test.ts` (integration: 3 tests against the Sanity query endpoint mocked by MSW). `npx tsc --noEmit` passes.
- **Observations:**
  - Test file paths differ from the plan: the plan lists `src/lib/content/`, but the content layer lives in `src/content/` (created by SI-5). The tests were kept next to the code they test.
  - Integration test is `.ts`, not `.tsx`: there is no page yet to render (pages arrive in SI-13 and SI-14), so the test checks the content path up to the parsed value.
  - `@sanity/client` does not go through `msw/node` in this environment: an MSW handler on the Sanity host was never called and the real Sanity data came back. The integration test therefore uses a fetch-based `Fetcher` against the same endpoint (which MSW does intercept, verified). The real `createSanityFetcher` is still covered by its env-guard unit tests only.
  - MSW server moved to `src/test/server.ts` so tests can add handlers with `server.use()`; `vitest.setup.ts` imports it. Behavior unchanged.
  - Nothing committed.

### SI-7 — GitHub integration for projects (Setup)
- **Status:** completed
- **Tests:** no tests (Setup SI); AC checks: build-time fetch module in place with no browser call; resolver logic in place; daily cron verified on `origin/main`. `npm test` 20 passing, `npx tsc --noEmit` passes.
- **Observations:**
  - Library: `@octokit/rest@22.0.1` (exact pin, the one TD-06 names). Context7 `/octokit/rest.js` v22.0.1 checked for `new Octokit({auth})` and `octokit.rest.repos.get`. Not yet in `library-refs.md`; add the entry when the library-refs cache is next refreshed.
  - `src/lib/github/repo.ts`: `parseRepoUrl` (github.com only), `createGithubClient` (reads `GITHUB_TOKEN`, unauthenticated fallback), `fetchRepoData` (description, language, stars, pushed_at, html_url). Server-side only.
  - `src/lib/github/social-image.ts`: `resolveSocialImage` returns the curated image when set, otherwise `{kind:'generated', slug}`. The generated card itself is NOT built here (a later SI produces it).
  - Curated image needs a field in content: added `socialImage` (Sanity `image`, optional) to the project schema, to `PROJECTS_QUERY` (`socialImage.asset->url`), and to zod as `z.url().nullish()`. No images are uploaded yet, so every project currently resolves to the generated card.
  - Daily rebuild: `rebuild.yml` on `origin/main` already has `schedule: cron '17 6 * * *'` (added in SI-5). AC met there.
  - Gap for later: `rebuild.yml` does not pass a `GITHUB_TOKEN` env to the build yet. The fetch works unauthenticated, but it is limited to 60 req/h. Wire it in SI-8/SI-15 (default Actions token is enough).
  - `.env.example` gained `GITHUB_TOKEN=` (blank, server-side only).
  - Changes are in the local working folder only; not committed or pushed (the local folder is not a clone of `Hiaguedes/portfolio`).

### Plan change (user, 2026-12-10) — environments
- Dev is no longer a published site. The branch `develop` runs the current build (tests + static build) as the test check; `main` is the production publish to GitHub Pages at is-a.dev (no `basePath`).
- SI-15 was rewritten as "Pipeline de publicação em produção" (depends on SI-16). A new **SI-16 — Ambientes develop e main** was added: creates `develop` from `main`, adjusts `rebuild.yml` triggers, passes `secrets.GITHUB_TOKEN` to the build, and registers the is-a.dev subdomain.
- Total SIs: 16. SI-16 is pending; the `develop` branch does not exist on the remote yet and is created when SI-16 runs.
- Still open for SI-16: the is-a.dev subdomain name (user's choice).
- is-a.dev subdomain chosen by the user: `hiaguedes.is-a.dev` (recorded in SI-16 technical action 4). SI-16 is ready to run; not started.

### SI-8 — GitHub integration for projects (Verification)
- **Status:** completed
- **Tests:** 28 passing across 7 files (`npm test`), including `src/lib/github/social-image.test.ts` (unit: 3 tests, curated image wins; null or absent falls back to the generated card) and `src/lib/github/github.integration.test.ts` (integration: 3 fetch tests + 2 `parseRepoUrl` tests, GitHub API mocked by MSW). `npx tsc --noEmit` passes.
- **Observations:**
  - Test paths follow the plan (`src/lib/github/`). The integration file is `.ts`, not `.tsx`: no project page exists yet (SI-14), so the test stops at the mapped `RepoData`.
  - Octokit goes through global `fetch`, which MSW intercepts in the jsdom environment (same as the MSW checks in SI-6). Auth header verified: `Authorization: token <value>` when a token is set.
  - Plan wording "project pages render from it" is deferred to SI-14, where the pages exist.
  - Nothing committed.

### SI-9 — Source of the hero "Editor" JSON (Setup)
- **Status:** completed
- **Tests:** no tests (Setup SI); AC checks: `src/lib/hero/hero-json.ts` fetches at build; `src/components/hero-editor.tsx` renders the text with no client state or request. `npm test` 28 passing, `tsc --noEmit` passes.
- **Observations:**
  - Source: `info.json` at the root of the npm package `hiaguedes` (latest; 2.0.5 at check time). Fetched from `https://unpkg.com/hiaguedes/info.json`, which answers 302 to the versioned path and then 200 `application/json`. Global `fetch` follows the redirect. Checked: the response is byte-identical to the published 2.0.5 file.
  - unpkg is a third-party mirror. If it becomes a problem, switch to a pinned URL or to the registry tarball; not changed now.
  - The fetch keeps the raw text as published and only runs `JSON.parse` to fail the build on invalid JSON. Nothing is translated or reshaped.
  - The panel is not wired into a page yet; `/home` (SI-12) uses it.
  - Nothing committed.

### SI-10 — Source of the hero "Editor" JSON (Verification)
- **Status:** completed
- **Tests:** 33 passing across 9 files (`npm test`), including `src/components/hero-editor.test.tsx` (unit: 2 tests, renders the received JSON verbatim) and `src/lib/hero/hero.integration.test.tsx` (integration: 3 tests, fetch mocked by MSW through the panel; malformed JSON and a 500 both reject). `npx tsc --noEmit` passes.
- **Observations:**
  - Test paths follow the plan. The integration file is `.tsx` because it renders the panel (per the plan).
  - The integration test uses a simulated payload that cannot match the real `info.json`, so a pass proves the MSW interception.
  - Nothing committed.

### Fix after SI-10 (user report: "Missing <html> and <body> tags in the root layout")
- Cause: `src/app/layout.tsx` was a pass-through; the `/` redirect page rendered inside it without `<html>`/`<body>`.
- Fix: removed `src/app/layout.tsx`; moved `src/app/page.tsx` to `src/app/(root)/page.tsx` with its own `(root)/layout.tsx` (`<html lang="en">`, `<body>`). `[locale]/layout.tsx` keeps `<html lang={locale}>`. Import in `src/i18n/root-redirect.test.tsx` updated.
- Verified: `npx next build --webpack` passes; `out/index.html` has `lang="en"`, `out/en` `lang="en"`, `out/pt` `lang="pt"`; no "Missing <html>" in `out/`. `npm test` 33 passing; `tsc --noEmit` passes.
- Open: the default Turbopack build (`npm run build`) hung at "Creating an optimized production build" in this WSL environment, in several runs. It passed at SI-1. Not resolved; webpack used for verification.
- Build decision (user, option 1): `npm run build` now runs `next build --webpack`. Turbopack still hangs at "Creating an optimized production build" in this environment; `next.config.ts` pins `turbopack.root` and `outputFileTracingRoot` to the project (removes the wrong-root warning). Diagnosis: a Turbopack worker reads `node_modules/hls.js`, a dependency of Sanity Studio; excluding the Studio from `tsconfig` did not fix it, so that change was reverted. Revisit when moving back to Turbopack.
- Verified: `npm run build` passes (`/`, `/en`, `/pt`); `out/` has `lang` en/en/pt; `npm test` 33 passing; `tsc --noEmit` passes.

### SI-11 — Design-system workbench (Setup)
- **Status:** completed
- **Tests:** no tests (Setup SI); AC checks: `storybook build` passes (exit 0); `npx tsc --noEmit` passes; `npm test` 33 passing.
- **Observations:**
  - Versions: `storybook@^11.0.4` and `@storybook/nextjs-vite@^11.0.4` (peer deps accept `next ^16`, `react ^19`). Context7 documents Next + Tailwind via PostCSS and the Vite builder via `viteFinal`.
  - Tailwind 4 is not reached through PostCSS in Storybook (the project has no `postcss.config`; Next's webpack build compiles `globals.css` on its own). `.storybook/main.ts` adds `@tailwindcss/vite@4.3.3` in `viteFinal`. `.storybook/preview.ts` imports `src/app/globals.css`.
  - The build is slow: the `@tailwindcss/vite` transform took ~470 s on WSL (`/mnt/c`). Not optimized yet. Likely source scanning across the project on the WSL drive; a fix would be narrowing Tailwind's sources with `@source` in `globals.css`. Open.
  - Stories: one, for `HeroEditor` (the only shared component so far). `src/components/hero-editor.stories.tsx`.
  - Scripts: `storybook` (dev, port 6006) and `build-storybook` (output to `/tmp/portfolio-storybook`, outside the repo; publishing is out of v1).
  - Not checked: opening the dev server in a browser to see the story render. The build proves compilation, not the rendered page.
  - Nothing committed.

### SI-12 — Rota `/home` com o hero
- **Status:** completed
- **Tests:** 36 passing across 10 files (`npx vitest run`), including `src/app/[locale]/home/home.integration.test.tsx` (3 tests: en and pt render the MSW-mocked JSON in the Editor panel with the locale's text; a failed JSON request rejects). `npx tsc --noEmit` passes. `npm run build` passes and generates `/en/home` and `/pt/home`.
- **Observations:**
  - Page: `src/app/[locale]/home/page.tsx`. Server component, fetches the hero JSON at build via `fetchHeroJson()` (TD-02), renders `HeroEditor` inside a `NextIntlClientProvider` with the locale's messages.
  - Built output: `out/en/home/index.html` has `lang="en"` and the English text; `out/pt/home/index.html` has `lang="pt"` and the Portuguese text.
  - New UI copy written by me (not from the plan): `home.intro` and `home.editorTitle` in `messages/en.json` and `messages/pt.json`. Review the wording.
  - The integration test mocks `next-intl/server` (`setRequestLocale` only). It throws under jsdom ("not supported in Client Components"). The build covers that path.
  - The placeholder `src/app/[locale]/page.tsx` (SI-3) is kept. The plan does not say to remove it, and the `/` redirect still lands on `/<locale>/`. Decide later whether `/<locale>/` should redirect to `/home`.
  - Nothing committed.

### SI-13 — Rota `/whoami` (sem formulário de contato)
- **Status:** completed
- **Tests:** 41 passing across 11 files (`npx vitest run`), including `src/app/[locale]/whoami/whoami.integration.test.tsx` (6 tests: en and pt render timeline, contact links and resume link from the MSW-mocked Sanity query; no form; resume link omitted when null; malformed document rejects). `npx tsc --noEmit` passes. `npm run build` passes and generates `/en/whoami` and `/pt/whoami` from the live Sanity query.
- **Observations:**
  - Resume source: the plan says "download do currículo" but the Sanity `whoami` schema had no field for it. Added `resume` (file, PDF only) to `sanity/schemaTypes/index.ts`, `resumeUrl: "resume.asset->url"` to `WHOAMI_QUERY`, and `resumeUrl: z.url().nullish()` to `whoamiSchema`. The link renders only when a file is uploaded. The Studio field is new, so it needs an upload in the Studio; the schema change is not deployed to the Studio until `sanity deploy` or the dev Studio is used.
  - Page: `src/app/[locale]/whoami/page.tsx` (server, `getWhoami(createSanityFetcher())` at build). View: `src/components/whoami-view.tsx` (no form; contact links open in a new tab with `rel="noopener noreferrer"`).
  - Test fetcher: the page's fetcher is replaced with a fetch-based one in the integration test, because @sanity/client bypasses MSW (same reason as SI-6). `setRequestLocale` is mocked as in SI-12.
  - New UI copy written by me: `whoami.title`, `timeline`, `resume`, `contact` in `messages/en.json` and `messages/pt.json`.
  - Build: the live Sanity whoami document is read at build; the build passed with the new query.
  - Nothing committed.

### SI-14 — Rotas `/projects` e `/projects/{name}`
- **Status:** completed
- **Tests:** 48 passing across 13 files (`npx vitest run`), including `src/app/[locale]/projects/projects.integration.test.tsx` (3 tests: one card per project with GitHub stars in en; locale-prefixed card links in pt; a failed GitHub request rejects) and `src/app/[locale]/projects/[name]/project.integration.test.tsx` (4 tests: curated social image; generated-card fallback; unpublished slug returns not found; `generateStaticParams` yields one entry per project and locale). `npx tsc --noEmit` passes. `npm run build` passes and generates `/en/projects`, `/pt/projects`, `/en/projects/portfolio`, `/pt/projects/portfolio` from live Sanity and GitHub data.
- **Observations:**
  - Data layer: `src/lib/projects/load.ts` unites Sanity content (`getProjects`) with build-time GitHub data (`fetchRepoData`) and the social-preview resolution (`resolveSocialImage`). A project without `repoUrl` gets `repo: null`. A failed GitHub request fails the build.
  - Pages: `src/app/[locale]/projects/page.tsx` and `src/app/[locale]/projects/[name]/page.tsx` (the `name` segment is the Sanity slug; `generateStaticParams` returns each locale × published slug; unknown slug → not found). Components: `src/components/projects-grid.tsx`, `src/components/project-detail.tsx`.
  - Test fetcher: the Sanity client is mocked to a fetch-based fetcher (as in SI-13); GitHub goes through Octokit's global fetch, which MSW intercepts.
  - Trailing slash: in tests Next's `Link` does not add the trailing slash (`next.config` is not read), so the test accepts both forms. The build output has `href="/en/projects/portfolio/"`, checked.
  - Social preview: the live project has no curated image, so the page renders the generated-card placeholder (`data-social-card`). The card image itself is not generated yet; the plan puts it in a later SI.
  - GitHub requests are unauthenticated in the build for now. `GITHUB_TOKEN` (`secrets.GITHUB_TOKEN`) is wired in SI-16.
  - New UI copy written by me: `projects.*` keys in `messages/en.json` and `messages/pt.json`.
  - Nothing committed.

### SI-17 — Tokens de design e componentes base (shadcn) (Setup)
- **Status:** completed
- **Tests:** 57 passing across 15 files (`npx vitest run`), including `src/components/ui/button.test.tsx` (4 tests: default variant and size, variant tokens, className override via tailwind-merge, `asChild` keeps the variant classes) and `src/styles/tokens.test.ts` (5 tests: palette stops present, light/dark role mapping, `@theme inline` exposure, no accent token, committed `tokens.css` equals the generated output). `npx tsc --noEmit` passes. `npm run build` passes. `npm run build-storybook` passes with the new stories (`UI/Button`, `UI/Card`, `UI/Badge`).
- **Observations:**
  - Tokens: `design/tokens.json` in DTCG format (`$value`, `$type`, `$description`; color objects with `colorSpace`, `components`, `alpha`, `hex`; aliases `{color.snow.N}`). The designtokens.org format page is a preview draft; the shape above is what the draft describes.
  - Palette: "Snow country" from the user's image: `#D6DADF` (0), `#C7CDD4` (25), `#9BA2AC` (50), `#596068` (75), `#252A32` (100).
  - Semantic roles: light and dark roles alias palette stops. Dark mode follows `prefers-color-scheme` (no toggle; the manual toggle is out of scope, see SI-17 text). No accent token (TD-05: not decided).
  - Generator: `scripts/build-tokens.mjs` writes `src/styles/tokens.css` (`:root` palette and light roles, `prefers-color-scheme: dark` roles, `@theme inline` mapping). Regenerate with `node scripts/build-tokens.mjs` after editing the tokens.
  - Components follow the shadcn structure: `src/lib/utils.ts` (`cn` with clsx and tailwind-merge), `src/components/ui/button.tsx` (cva variants, Radix `Slot` for `asChild`), `card.tsx`, `badge.tsx`. Pinned exact: `class-variance-authority@0.7.1`, `clsx@2.1.1`, `tailwind-merge@3.7.3`, `@radix-ui/react-slot@1.5.3`.
  - Screens: `/home`, `/whoami`, `/projects` and `/projects/{name}` use the `ui/` components. Text and data unchanged.
  - Tailwind: utilities used only in TSX were not generated (the CSS had only `@apply` results). The project had no PostCSS config. Fixed by adding `@tailwindcss/postcss@4.3.3` (exact) and `postcss.config.mjs`, and `@source "../";` in `src/app/globals.css`. The build then emits the utilities.
  - `package.json` `dev` script stays `next dev --webpack`. The running dev server must be restarted to pick up the PostCSS config.
  - Nothing committed.

### SI-16 — Ambientes develop e main (Setup)
- **Status:** pending
- **Tests:** _(empty — Infra; verified by the acceptance criteria)_
- **Observations:**
  - Done: branch `develop` created from `origin/main` (8930a12) and pushed. `main` untouched.
  - Done: `.github/workflows/rebuild.yml` runs on push to `develop` (test + build; no publish job yet, that is SI-15). `GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}` is set in the job env for the build (SI-7 GitHub data, server-side only).
  - Done: `.gitignore` allows `.env.example` (the `.env*` rule hid it).
  - Verified locally on the develop copy with the CI commands: `npm ci`, `npm test` (57 passing), `npm run build` (exit 0).
  - Pending: action 4, `hiaguedes.is-a.dev` registration (PR to the is-a.dev register repo). Deferred by the user until the design is complete; confirm before opening the PR.
  - Local copy of the project still has the stray `personal-ai-projects/` folder inside `projects/front/portfolio`; its removal was denied by the auto mode and needs an explicit path confirmation. It is not in the commit.
