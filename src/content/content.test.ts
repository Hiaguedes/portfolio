import {describe, expect, it} from 'vitest'
import {createSanityFetcher} from './client'
import {getProjects, getWhoami, PROJECTS_QUERY, WHOAMI_QUERY, type Fetcher} from './fetchers'

const validProject = {
  _id: 'p1',
  name: 'Portfolio',
  slug: 'portfolio',
  summary: {en: 'A site', pt: 'Um site'},
  stack: ['Next.js', 'TypeScript'],
  repoUrl: 'https://github.com/example/portfolio',
  order: 1,
}

const validWhoami = {
  intro: {en: 'Hi', pt: 'Oi'},
  timeline: [{period: '2024', title: {en: 'Dev', pt: 'Dev'}, body: {en: 'x', pt: 'x'}}],
  contactLinks: [{label: 'GitHub', url: 'https://github.com/example'}],
}

// Fake fetcher: returns the canned raw result and records the query it was called with.
function fakeFetch(result: unknown) {
  const calls: string[] = []
  const fetch: Fetcher = async (query) => {
    calls.push(query)
    return result
  }
  return {fetch, calls}
}

describe('getProjects', () => {
  it('returns typed projects for a valid Sanity result', async () => {
    const {fetch, calls} = fakeFetch([validProject])
    const projects = await getProjects(fetch)
    expect(projects).toHaveLength(1)
    expect(projects[0].summary.pt).toBe('Um site')
    expect(calls[0]).toBe(PROJECTS_QUERY)
    expect(PROJECTS_QUERY).toContain('_type == "project"')
  })

  it('rejects a malformed document (missing pt summary)', async () => {
    const {fetch} = fakeFetch([{...validProject, summary: {en: 'only english'}}])
    await expect(getProjects(fetch)).rejects.toThrow()
  })

  it('accepts a project whose optional repository URL is null (empty in Sanity)', async () => {
    const {fetch} = fakeFetch([{...validProject, repoUrl: null}])
    const [project] = await getProjects(fetch)
    expect(project.repoUrl).toBeNull()
  })

  it('rejects a project with an invalid repository URL', async () => {
    const {fetch} = fakeFetch([{...validProject, repoUrl: 'not-a-url'}])
    await expect(getProjects(fetch)).rejects.toThrow()
  })
})

describe('getWhoami', () => {
  it('returns the typed whoami document', async () => {
    const {fetch, calls} = fakeFetch(validWhoami)
    const who = await getWhoami(fetch)
    expect(who.contactLinks[0].url).toBe('https://github.com/example')
    expect(calls[0]).toBe(WHOAMI_QUERY)
  })

  it('treats never-filled array fields (null from Sanity) as empty lists', async () => {
    const {fetch} = fakeFetch({intro: {en: 'Hi', pt: 'Oi'}, timeline: null, contactLinks: null})
    const who = await getWhoami(fetch)
    expect(who.timeline).toEqual([])
    expect(who.contactLinks).toEqual([])
  })

  it('rejects a contact link with a non-URL value', async () => {
    const {fetch} = fakeFetch({...validWhoami, contactLinks: [{label: 'X', url: 'nope'}]})
    await expect(getWhoami(fetch)).rejects.toThrow()
  })
})

describe('createSanityFetcher', () => {
  it('fails fast when the project id is not configured', () => {
    expect(() => createSanityFetcher({})).toThrow(/NEXT_PUBLIC_SANITY_PROJECT_ID/)
  })

  it('builds a fetcher when the project id is set', () => {
    const fetcher = createSanityFetcher({NEXT_PUBLIC_SANITY_PROJECT_ID: 'abc123'})
    expect(typeof fetcher).toBe('function')
  })
})
