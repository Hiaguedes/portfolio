import { describe, expect, it, vi } from 'vitest'
import { http, HttpResponse } from 'msw'
import { render, screen } from '@testing-library/react'
import { server } from '../../../../test/server'
import type { Fetcher } from '@/content/fetchers'
import ProjectPage, { generateStaticParams } from './page'

const SANITY_URL = 'https://gx84p4vs.api.sanity.io/v2025-02-06/data/query/production'
const sanityFetch: Fetcher = async (query) => {
  const res = await fetch(`${SANITY_URL}?query=${encodeURIComponent(query)}`)
  return ((await res.json()) as { result: unknown }).result
}
vi.mock('@/content/client', () => ({ createSanityFetcher: () => sanityFetch }))
vi.mock('next-intl/server', () => ({ setRequestLocale: () => {} }))

const GITHUB_URL = 'https://api.github.com/repos/Hiaguedes/portfolio'
const base = {
  _id: 'p1',
  name: 'Portfolio',
  slug: 'portfolio',
  summary: { en: 'The site', pt: 'O site' },
  stack: ['Next.js', 'TypeScript'],
  repoUrl: 'https://github.com/Hiaguedes/portfolio',
  order: 1,
}
const githubOk = http.get(GITHUB_URL, () =>
  HttpResponse.json({
    description: 'x',
    language: 'TypeScript',
    stargazers_count: 7,
    pushed_at: '2026-12-01T00:00:00Z',
    html_url: 'https://github.com/Hiaguedes/portfolio',
  }),
)

async function renderProject(locale: string, name: string) {
  const element = await ProjectPage({ params: Promise.resolve({ locale, name }) })
  return render(element)
}

describe('/projects/{name} page (Sanity and GitHub mocked by MSW)', () => {
  it('renders the project data and the curated social image when one is set', async () => {
    const curated = 'https://cdn.sanity.io/images/gx84p4vs/production/card.png'
    server.use(
      http.get(SANITY_URL, () =>
        HttpResponse.json({ result: [{ ...base, socialImage: curated }] }),
      ),
      githubOk,
    )
    const { container } = await renderProject('en', 'portfolio')
    expect(screen.getByRole('heading', { name: 'Portfolio' })).toBeTruthy()
    expect(screen.getByText('The site')).toBeTruthy()
    expect(screen.getByText('Next.js')).toBeTruthy()
    expect(screen.getByText('TypeScript')).toBeTruthy()
    expect(container.querySelector('img')?.getAttribute('src')).toBe(curated)
    expect(container.querySelector('[data-social-card]')).toBeNull()
  })

  it('falls back to the generated card when no social image is set', async () => {
    server.use(
      http.get(SANITY_URL, () => HttpResponse.json({ result: [{ ...base, socialImage: null }] })),
      githubOk,
    )
    const { container } = await renderProject('pt', 'portfolio')
    expect(screen.getByRole('heading', { name: 'Portfolio' })).toBeTruthy()
    expect(screen.getByText('O site')).toBeTruthy()
    expect(container.querySelector('img')).toBeNull()
    expect(container.querySelector('[data-social-card="portfolio"]')).toBeTruthy()
  })

  it('returns not found for a slug that is not published', async () => {
    server.use(
      http.get(SANITY_URL, () => HttpResponse.json({ result: [{ ...base, socialImage: null }] })),
      githubOk,
    )
    await expect(renderProject('en', 'missing-project')).rejects.toThrow()
  })

  it('generates one static page per project and locale', async () => {
    server.use(
      http.get(SANITY_URL, () =>
        HttpResponse.json({ result: [base, { ...base, _id: 'p2', slug: 'other' }] }),
      ),
    )
    const params = await generateStaticParams()
    expect(params).toEqual([
      { locale: 'en', name: 'portfolio' },
      { locale: 'en', name: 'other' },
      { locale: 'pt', name: 'portfolio' },
      { locale: 'pt', name: 'other' },
    ])
  })
})
