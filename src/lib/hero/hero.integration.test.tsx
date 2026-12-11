import {describe, expect, it} from 'vitest'
import {http, HttpResponse} from 'msw'
import {render, screen} from '@testing-library/react'
import {server} from '../../test/server'
import {HERO_JSON_URL, fetchHeroJson} from './hero-json'
import {HeroEditor} from '../../components/hero-editor'

const payload = '{\n  "name": "Simulated Person",\n  "location": "Rio de Janeiro"\n}'

describe('hero JSON: build fetch to rendered panel (API mocked by MSW)', () => {
  it('renders exactly the payload the build fetched', async () => {
    server.use(
      http.get(HERO_JSON_URL, () =>
        HttpResponse.text(payload, {headers: {'content-type': 'application/json'}}),
      ),
    )
    const raw = await fetchHeroJson()
    render(<HeroEditor json={raw} />)
    expect(screen.getByLabelText('Editor').textContent).toBe(payload)
  })

  it('rejects when the published JSON is malformed, so the build fails', async () => {
    server.use(http.get(HERO_JSON_URL, () => HttpResponse.text('{not json')))
    await expect(fetchHeroJson()).rejects.toThrow()
  })

  it('rejects when the request does not succeed', async () => {
    server.use(http.get(HERO_JSON_URL, () => new HttpResponse(null, {status: 500})))
    await expect(fetchHeroJson()).rejects.toThrow(/500/)
  })
})
