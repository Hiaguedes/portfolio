import {describe, expect, it} from 'vitest'
import {http, HttpResponse} from 'msw'
import {server} from '../test/server'
import type {Fetcher} from './fetchers'
import {getProjects, getWhoami} from './fetchers'

// Sanity query endpoint for project gx84p4vs / dataset production (values from .env.local).
// @sanity/client's transport bypasses msw/node in this environment, so these tests use a fetch-based
// Fetcher against the same endpoint; the real client is covered by content.test.ts.
const QUERY_URL = 'https://gx84p4vs.api.sanity.io/v2025-02-06/data/query/production'

const sanityFetch: Fetcher = async (query) => {
  const res = await fetch(`${QUERY_URL}?query=${encodeURIComponent(query)}`)
  const body = (await res.json()) as {result: unknown}
  return body.result
}

const sanityProject = {
  _id: 'p1',
  name: 'Portfolio',
  slug: 'portfolio',
  summary: {en: 'A site', pt: 'Um site'},
  stack: ['Next.js', 'TypeScript'],
  repoUrl: null,
  order: 1,
}

describe('content access against the Sanity query endpoint (HTTP mocked by MSW)', () => {
  it('reads and types the published projects', async () => {
    server.use(http.get(QUERY_URL, () => HttpResponse.json({result: [sanityProject]})))
    const projects = await getProjects(sanityFetch)
    expect(projects).toHaveLength(1)
    expect(projects[0].slug).toBe('portfolio')
    expect(projects[0].repoUrl).toBeNull()
  })

  it('reads whoami and turns never-filled Sanity arrays into empty lists', async () => {
    server.use(
      http.get(QUERY_URL, () =>
        HttpResponse.json({
          result: {intro: {en: 'Hi', pt: 'Oi'}, timeline: null, contactLinks: null},
        }),
      ),
    )
    const who = await getWhoami(sanityFetch)
    expect(who.intro.pt).toBe('Oi')
    expect(who.timeline).toEqual([])
    expect(who.contactLinks).toEqual([])
  })

  it('fails the build path when Sanity returns a malformed project', async () => {
    server.use(
      http.get(QUERY_URL, () =>
        HttpResponse.json({result: [{...sanityProject, summary: {en: 'only english'}}]}),
      ),
    )
    await expect(getProjects(sanityFetch)).rejects.toThrow()
  })
})
