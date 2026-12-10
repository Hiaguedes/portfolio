import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// TD-11: unit + integration tests, jsdom, MSW for network. No e2e in v1.
export default defineConfig({
  plugins: [react()],
  resolve: {
    // Mirrors the tsconfig `@/*` path alias (Vitest does not read tsconfig paths by default).
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    environment: 'jsdom',
    setupFiles: './vitest.setup.ts',
  },
})
