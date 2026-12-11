import { describe, expect, it, vi } from 'vitest'
import { http, HttpResponse } from 'msw'
import { render, screen } from '@testing-library/react'
import { server } from '../../../test/server'
import { HERO_JSON_URL } from '@/lib/hero/hero-json'
import HomePage from './page'

// setRequestLocale only sets the locale for static rendering; it throws outside a Next render
// (jsdom). The build (SI-12 AC: /en/home and /pt/home generated) covers that path.
vi.mock('next-intl/server', () => ({ setRequestLocale: () => {} }))

const payload = '{\n  "name": "Simulated Person",\n  "location": "Rio de Janeiro"\n}'

async function renderHome(locale: string) {
  const element = await HomePage({ params: Promise.resolve({ locale }) })
  return render(element)
}

describe('/home page (hero JSON mocked by MSW)', () => {
  it('renders the Editor panel with the published JSON and English text for /en/home', async () => {
    server.use(
      http.get(HERO_JSON_URL, () =>
        HttpResponse.text(payload, { headers: { 'content-type': 'application/json' } }),
      ),
    )
    await renderHome('en')
    expect(screen.getByLabelText('Editor').textContent).toBe(payload)
    expect(screen.getByRole('heading', { name: 'Portfolio' })).toBeTruthy()
    expect(screen.getByText('Hero data comes from the hiaguedes npm package.')).toBeTruthy()
  })

  it('renders the same JSON with Portuguese text for /pt/home', async () => {
    server.use(
      http.get(HERO_JSON_URL, () =>
        HttpResponse.text(payload, { headers: { 'content-type': 'application/json' } }),
      ),
    )
    await renderHome('pt')
    expect(screen.getByLabelText('Editor').textContent).toBe(payload)
    expect(screen.getByRole('heading', { name: 'Portfólio' })).toBeTruthy()
    expect(screen.getByText('Os dados do hero vêm do pacote npm hiaguedes.')).toBeTruthy()
  })

  it('rejects when the hero JSON request fails, so the page is not built', async () => {
    server.use(http.get(HERO_JSON_URL, () => new HttpResponse(null, { status: 500 })))
    await expect(renderHome('en')).rejects.toThrow(/500/)
  })
})
