import { cleanup } from '@testing-library/react'
import { afterAll, afterEach, beforeAll } from 'vitest'
import { server } from './src/test/server'

// msw 3.x option name (earlier majors used onUnhandledRequest). Verified against msw@3.0.10.
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => {
  // Vitest globals are off, so RTL's automatic cleanup is not registered; do it here.
  cleanup()
  server.resetHandlers()
})
afterAll(() => server.close())
