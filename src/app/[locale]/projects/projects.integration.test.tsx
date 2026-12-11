import { describe, expect, it, vi } from 'vitest'
import { http, HttpResponse } from 'msw'
import { render, screen } from '@testing-library/react'
import { server } from '../../../test/server'
import type { Fetcher } from '@/content/fetchers'
import ProjectsPage from './page'

// Sanity: fetch-based fetcher against the query endpoint, answered by MSW (see content.integration.test.ts).
const SANITY_URL = 'https://gx84p4vs.api.sanity.io/v2025-02-06/data/query/production'
const sanityFetch: Fetcher = async (query) => {
  const res = await fetch(`${SANITY_URL}?query=${encodeURIComponent(query)}`)
  return ((await res.json()) as { result: unknown }).result
}
vi.mock('@/content/client', () => ({ createSanityFetcher: () => sanityFetch }))
vi.mock('next-intl/server', () => ({ setRequestLocale: () => {} }))

const GITHUB_URL = 'https://api.github.com/repos/Hiaguedes/portfolio'
const sanityProjects = [
  {
    _id: 'p1',
    name: 'Portfolio',
    slug: 'portfolio',
    summary: { en: 'The site', pt: 'O site' },
    stack: ['Next.js'],
    repoUrl: 'https://github.com/Hiaguedes/portfolio',
    socialImage: null,
    order: 1,
  },
  {
    _id: 'p2',
    name: 'Offline tool',
    slug: 'offline-tool',
    summary: { en: 'No repo yet', pt: 'Sem repositório' },
    stack: [],
    repoUrl: null,
    socialImage: null,
    order: 2,
  },
]

describe('/projects page (Sanity and GitHub mocked by MSW)', () => {
  it('renders one card per project in English, with GitHub stars', async () => {
    server.use(
      http.get(SANITY_URL, () => HttpResponse.json({ result: sanityProjects })),
      http.get(GITHUB_URL, () =>
        HttpResponse.json({
          description: 'x',
          language: 'TypeScript',
          stargazers_count: 7,
          pushed_at: '2026-12-01T00:00:00Z',
          html_url: 'https://github.com/Hiaguedes/portfolio',
        }),
      ),
    )
    const element = await ProjectsPage({ params: Promise.resolve({ locale: 'en' }) })
    render(element)
    expect(screen.getByRole('heading', { name: 'Portfolio' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Offline tool' })).toBeTruthy()
    expect(screen.getAllByRole('link', { name: 'View project' })).toHaveLength(2)
    expect(screen.getByText('The site')).toBeTruthy()
    expect(screen.getByText(/Stars: 7/)).toBeTruthy()
  })

  it('links each card to its locale-prefixed project route', async () => {
    server.use(
      http.get(SANITY_URL, () => HttpResponse.json({ result: sanityProjects })),
      http.get(GITHUB_URL, () => HttpResponse.json({ stargazers_count: 0, html_url: 'x' })),
    )
    const element = await ProjectsPage({ params: Promise.resolve({ locale: 'pt' }) })
    render(element)
    expect(screen.getByRole('heading', { name: 'Projetos' })).toBeTruthy()
    const links = screen.getAllByRole('link', { name: 'Ver projeto' })
    // Trailing-slash form is applied by Next from next.config (trailingSlash: true); the build output is checked separately.
    expect(links[0].getAttribute('href')).toMatch(/^\/pt\/projects\/portfolio\/?$/)
    expect(links[1].getAttribute('href')).toMatch(/^\/pt\/projects\/offline-tool\/?$/)
  })

  it('fails the build when a GitHub request fails', async () => {
    server.use(
      http.get(SANITY_URL, () => HttpResponse.json({ result: sanityProjects })),
      http.get(GITHUB_URL, () => new HttpResponse(null, { status: 500 })),
    )
    await expect(ProjectsPage({ params: Promise.resolve({ locale: 'en' }) })).rejects.toThrow()
  })
})
