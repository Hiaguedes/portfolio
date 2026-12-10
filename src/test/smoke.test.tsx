import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

// SI-2 smoke test: proves jsdom + RTL + the setup file work end to end.
function Greeting({ name }: { name: string }) {
  return <h1>Hello {name}</h1>
}

describe('test setup smoke', () => {
  it('renders a component with @testing-library/react', () => {
    render(<Greeting name="portfolio" />)
    expect(screen.getByRole('heading', { name: 'Hello portfolio' })).toBeTruthy()
  })
})
