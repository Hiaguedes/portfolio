import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Button } from './button'

describe('Button (shadcn-style)', () => {
  it('uses the default variant and size when none is given', () => {
    render(<Button>Save</Button>)
    const button = screen.getByRole('button', { name: 'Save' })
    expect(button.getAttribute('data-variant')).toBe('default')
    expect(button.getAttribute('data-size')).toBe('default')
    expect(button.className).toContain('bg-primary')
  })

  it('applies the requested variant token classes', () => {
    render(<Button variant="outline">Outline</Button>)
    expect(screen.getByRole('button', { name: 'Outline' }).className).toContain('border-border')
  })

  it('lets a caller className override a conflicting default (tailwind-merge)', () => {
    render(<Button className="h-12">Tall</Button>)
    const className = screen.getByRole('button', { name: 'Tall' }).className
    expect(className).toContain('h-12')
    expect(className).not.toContain('h-9')
  })

  it('renders its child element with asChild, keeping the variant classes', () => {
    render(
      <Button asChild variant="ghost">
        <a href="/en/projects/">Projects</a>
      </Button>,
    )
    const link = screen.getByRole('link', { name: 'Projects' })
    expect(link.getAttribute('href')).toBe('/en/projects/')
    expect(link.className).toContain('hover:bg-muted')
  })
})
