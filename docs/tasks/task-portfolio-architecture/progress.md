# task-portfolio-architecture — Progress

**Status:** in_progress
**SIs:** 4/15 completed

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
- **Status:** in_progress (partial: local parts done; blocked on the user for Sanity project id and webhook)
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
