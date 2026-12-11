import {describe, expect, it} from 'vitest'
import {render, screen} from '@testing-library/react'
import {HeroEditor} from './hero-editor'

describe('HeroEditor', () => {
  it('renders the received JSON verbatim', () => {
    const json = '{\n  "name": "Hiago Riba Guedes",\n  "blog": "https://hiaguedes.github.io"\n}'
    render(<HeroEditor json={json} />)
    expect(screen.getByLabelText('Editor').textContent).toBe(json)
  })

  it('shows a different payload as a different panel, with no transformation', () => {
    const payload = '{"name":"Ada","tags":["a","b"]}'
    render(<HeroEditor json={payload} />)
    expect(screen.getByLabelText('Editor').textContent).toBe(payload)
  })
})
