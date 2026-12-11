import { describe, expect, it, vi } from 'vitest'
import { http, HttpResponse } from 'msw'
import { render, screen } from '@testing-library/react'
import { server } from '../../../test/server'
import type { Fetcher } from '@/content/fetchers'
import WhoamiPage from './page'

// The real @sanity/client bypasses msw/node in this environment (see content.integration.test.ts),
// so the page's fetcher is replaced by a fetch-based one against the same query endpoint. MSW answers it.
const QUERY_URL = 'https://gx84p4vs.api.sanity.io/v2025-02-06/data/query/production'
const sanityFetch: Fetcher = async (query) => {
  const res = await fetch(`${QUERY_URL}?query=${encodeURIComponent(query)}`)
  return ((await res.json()) as { result: unknown }).result
}
vi.mock('@/content/client', () => ({ createSanityFetcher: () => sanityFetch }))

// setRequestLocale only sets the locale for static rendering; it throws outside a Next render (jsdom).
vi.mock('next-intl/server', () => ({ setRequestLocale: () => {} }))

const simulated = {
  intro: { en: 'Simulated intro', pt: 'Apresentação simulada' },
  timeline: [
    { period: '2020', title: { en: 'Started', pt: 'Começou' }, body: { en: 'First job', pt: 'Primeiro emprego' } },
    { period: '2024', title: { en: 'Moved on', pt: 'Seguiu' } },
  ],
  contactLinks: [{ label: 'GitHub', url: 'https://github.com/Hiaguedes' }],
  resumeUrl: 'https://cdn.sanity.io/files/gx84p4vs/production/resume.pdf',
}

async function renderWhoami(locale: string) {
  const element = await WhoamiPage({ params: Promise.resolve({ locale }) })
  return render(element)
}

describe('/whoami page (Sanity query mocked by MSW)', () => {
  it('renders the timeline, resume download and contact links in English', async () => {
    server.use(http.get(QUERY_URL, () => HttpResponse.json({ result: simulated })))
    await renderWhoami('en')
    expect(screen.getByRole('heading', { name: 'Who am I' })).toBeTruthy()
    expect(screen.getByText('Simulated intro')).toBeTruthy()
    expect(screen.getByText('Started')).toBeTruthy()
    expect(screen.getByText('Moved on')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Download resume' }).getAttribute('href')).toBe(simulated.resumeUrl)
    expect(screen.getByRole('link', { name: 'GitHub' }).getAttribute('href')).toBe('https://github.com/Hiaguedes')
  })

  it('renders Portuguese text for /pt/whoami', async () => {
    server.use(http.get(QUERY_URL, () => HttpResponse.json({ result: simulated })))
    await renderWhoami('pt')
    expect(screen.getByRole('heading', { name: 'Quem sou eu' })).toBeTruthy()
    expect(screen.getByText('Apresentação simulada')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Baixar currículo' })).toBeTruthy()
  })

  it('has no contact form', async () => {
    server.use(http.get(QUERY_URL, () => HttpResponse.json({ result: simulated })))
    const { container } = await renderWhoami('en')
    expect(container.querySelector('form')).toBeNull()
    expect(container.querySelector('input, textarea')).toBeNull()
  })

  it('omits the resume link when no file was uploaded', async () => {
    server.use(
      http.get(QUERY_URL, () => HttpResponse.json({ result: { ...simulated, resumeUrl: null } })),
    )
    await renderWhoami('en')
    expect(screen.queryByRole('link', { name: 'Download resume' })).toBeNull()
  })

  it('rejects when Sanity returns a malformed whoami, so the build fails', async () => {
    server.use(
      http.get(QUERY_URL, () => HttpResponse.json({ result: { intro: { en: 'only english' } } })),
    )
    await expect(renderWhoami('en')).rejects.toThrow()
  })
})
