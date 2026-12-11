import {describe, expect, it} from 'vitest'
import {http, HttpResponse} from 'msw'
import {server} from '../../test/server'
import {createGithubClient, fetchRepoData, parseRepoUrl} from './repo'

const REPO_URL = 'https://api.github.com/repos/Hiaguedes/portfolio'

const repoPayload = {
  description: 'Portfolio site',
  language: 'TypeScript',
  stargazers_count: 7,
  pushed_at: '2026-12-10T20:32:13Z',
  html_url: 'https://github.com/Hiaguedes/portfolio',
}

describe('build-time GitHub fetch (API mocked by MSW)', () => {
  it('maps the repository response to the fields the project pages use', async () => {
    server.use(http.get(REPO_URL, () => HttpResponse.json(repoPayload)))
    const data = await fetchRepoData(
      createGithubClient(undefined),
      'https://github.com/Hiaguedes/portfolio',
    )
    expect(data).toEqual({
      owner: 'Hiaguedes',
      repo: 'portfolio',
      description: 'Portfolio site',
      language: 'TypeScript',
      stars: 7,
      pushedAt: '2026-12-10T20:32:13Z',
      htmlUrl: 'https://github.com/Hiaguedes/portfolio',
    })
  })

  it('sends the token as the Authorization header when one is configured', async () => {
    let authorization: string | null = null
    server.use(
      http.get(REPO_URL, ({request}) => {
        authorization = request.headers.get('authorization')
        return HttpResponse.json(repoPayload)
      }),
    )
    await fetchRepoData(createGithubClient('ghp_test'), 'https://github.com/Hiaguedes/portfolio')
    expect(authorization).toBe('token ghp_test')
  })

  it('rejects when GitHub answers 404 for the repository', async () => {
    server.use(
      http.get(REPO_URL, () => HttpResponse.json({message: 'Not Found'}, {status: 404})),
    )
    await expect(
      fetchRepoData(createGithubClient(undefined), 'https://github.com/Hiaguedes/portfolio'),
    ).rejects.toThrow()
  })
})

describe('parseRepoUrl', () => {
  it('reads owner and repo, dropping a trailing .git', () => {
    expect(parseRepoUrl('https://github.com/Hiaguedes/portfolio.git')).toEqual({
      owner: 'Hiaguedes',
      repo: 'portfolio',
    })
  })

  it('rejects URLs that are not on github.com', () => {
    expect(() => parseRepoUrl('https://gitlab.com/Hiaguedes/portfolio')).toThrow(/GitHub repository URL/)
  })
})
