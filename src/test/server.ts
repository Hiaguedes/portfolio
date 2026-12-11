import { setupServer } from 'msw/node'

// Shared MSW server. vitest.setup.ts starts and stops it; tests add handlers with server.use().
export const server = setupServer()
