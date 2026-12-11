---
libs:
  "vitest":
    version: "5.1.2"
    context7_id: "/vitest-dev/vitest"
    fetched_at: "2026-12-10T15:24:35-03:00"
  "@testing-library/react":
    version: "16.3.3"
    context7_id: "/testing-library/react-testing-library"
    fetched_at: "2026-12-10T15:24:35-03:00"
  "msw":
    version: "3.0.10"
    context7_id: "/mswjs/msw"
    fetched_at: "2026-12-10T15:24:35-03:00"
  "@octokit/rest":
    version: "22.0.1"
    context7_id: "/octokit/rest.js"
    fetched_at: "2026-12-10T18:40:00-03:00"
sources_mtime:
  docs/decisions/technical-decisions-portfolio-architecture.md: "2026-12-10T15:15:16-03:00"
---

# Library references

Scope: TD-11 (testing: unit + integration, no e2e). Versions are the latest npm versions at fetch time (`npm view`); pin them at scaffold.

### vitest

Config for React components (jsdom + React plugin + setup file):

```ts
// vitest.config.ts
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: './vitest.setup.ts',
  },
})
```

- `test.environment`: `'node'` (default) | `'jsdom'` | `'happy-dom'` | `'edge-runtime'`; per-file override via `// @vitest-environment node`.
- jsdom / happy-dom are separate packages that must be installed.
- `setupFiles` runs before every test file (polyfills, `expect.extend`, MSW lifecycle).
- Project notes (from TD-11 research, not Context7): Vitest 5 + jsdom 31 need Node 24.15+ (environment has 22.6); async Server Components are not supported by Vitest, so test their logic as plain functions.

### @testing-library/react

```jsx
import { render, screen } from '@testing-library/react'

const { container, asFragment, rerender } = render(<App />)
screen.getByText(/hello ada/i)
rerender(<Greeting name="Grace" />)
```

- `cleanup()` is auto-registered via a global `afterEach`. Vitest does not expose globals by default (`test.globals: false`), so either set `globals: true` or call `cleanup()` in `afterEach` from the setup file.
- Opt out: `RTL_SKIP_AUTO_CLEANUP=true`, or import from `@testing-library/react/pure`.
- Interactions use `@testing-library/user-event` (separate package; v14 API is async: `await user.click(...)`, use `userEvent.setup()`).

### msw

Node server for tests (lifecycle):

```ts
import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'

const server = setupServer(...handlers)

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

// per-test override
server.use(http.get('/user', () => HttpResponse.json({ id: 'override' })))
```

- Version-sensitive: the fetched docs (msw 3.x) show the option as `onUnhandledFrame` (default `'warn'`); earlier majors used `onUnhandledRequest`. Verify against the installed version at scaffold.
- `server.use()` prepends runtime overrides; `resetHandlers()` restores initial handlers; `boundary()` scopes overrides to a callback.
- Place `server.listen/resetHandlers/close` in the Vitest `setupFiles`.

### @octokit/rest

Build-time GitHub client (TD-06). Pinned `22.0.1`; source: Context7 `/octokit/rest.js`, v22.0.1 docs.

```ts
import { Octokit } from '@octokit/rest'

const octokit = new Octokit({ auth: process.env.GITHUB_TOKEN })
const { data } = await octokit.rest.repos.get({ owner, repo })
```

- `auth` takes a token string (PAT, OAuth or installation token); the Authorization header is set from the token type. Omitting `auth` makes unauthenticated requests (60 req/h per IP).
- In GitHub Actions, the built-in `secrets.GITHUB_TOKEN` is enough for public repo reads; it is provided automatically and is not a repository variable.
- `octokit.rest.*` is typed per endpoint; `repos.get` returns `description`, `language`, `stargazers_count`, `pushed_at`, `html_url`.
- Project notes: the REST API does not expose a repo's custom social preview image (TD-06 marks this to verify), so the curated image comes from content.
