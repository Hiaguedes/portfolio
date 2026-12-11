import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
// The generator is plain ESM (scripts/build-tokens.mjs); the test imports the pure function only.
import { buildTokensCss } from '../../scripts/build-tokens.mjs'

const root = resolve(__dirname, '../..')
const doc = JSON.parse(readFileSync(resolve(root, 'design/tokens.json'), 'utf8'))
const committed = readFileSync(resolve(root, 'src/styles/tokens.css'), 'utf8')

describe('design tokens (DTCG source -> generated CSS)', () => {
  it('declares the five Snow country stops as palette variables', () => {
    const css = buildTokensCss(doc)
    for (const hex of ['#D6DADF', '#C7CDD4', '#9BA2AC', '#596068', '#252A32']) {
      expect(css).toContain(hex)
    }
    expect(css).toContain('--snow-0: #D6DADF;')
    expect(css).toContain('--snow-100: #252A32;')
  })

  it('maps each semantic role to a palette stop for light and dark themes', () => {
    const css = buildTokensCss(doc)
    expect(css).toContain('--background: var(--snow-0);')
    expect(css).toContain('@media (prefers-color-scheme: dark)')
    expect(css).toContain('--background: var(--snow-100);')
  })

  it('exposes the semantic roles as Tailwind theme colors', () => {
    const css = buildTokensCss(doc)
    expect(css).toContain('@theme inline {')
    expect(css).toContain('--color-primary: var(--primary);')
  })

  it('has no accent token yet (TD-05: accent is not decided)', () => {
    expect(buildTokensCss(doc)).not.toMatch(/--(color-)?accent/)
  })

  it('keeps the committed tokens.css in sync with design/tokens.json', () => {
    expect(committed).toBe(buildTokensCss(doc))
  })
})
