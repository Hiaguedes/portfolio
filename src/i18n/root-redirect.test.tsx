import { render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const replace = vi.fn()

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace }),
}))

import RootRedirect from '../app/(root)/page'

function setBrowserLanguages(languages: string[]) {
  Object.defineProperty(window.navigator, 'languages', {
    configurable: true,
    get: () => languages,
  })
}

describe('root redirect (/)', () => {
  const originalLanguages = window.navigator.languages

  beforeEach(() => {
    replace.mockClear()
  })

  afterEach(() => {
    Object.defineProperty(window.navigator, 'languages', {
      configurable: true,
      get: () => originalLanguages,
    })
  })

  it('sends a Portuguese browser to the /pt locale route', () => {
    setBrowserLanguages(['pt-BR', 'en-US'])
    render(<RootRedirect />)
    expect(replace).toHaveBeenCalledWith('/pt/')
  })

  it('sends an English browser to the /en locale route', () => {
    setBrowserLanguages(['en-GB'])
    render(<RootRedirect />)
    expect(replace).toHaveBeenCalledWith('/en/')
  })

  it('falls back to the default locale for unsupported languages', () => {
    setBrowserLanguages(['fr-FR'])
    render(<RootRedirect />)
    expect(replace).toHaveBeenCalledWith('/en/')
  })

  it('always lands on a locale-prefixed route', () => {
    setBrowserLanguages(['de-DE'])
    render(<RootRedirect />)
    expect(replace).toHaveBeenCalledTimes(1)
    expect(replace.mock.calls[0][0]).toMatch(/^\/(en|pt)\/$/)
  })
})
