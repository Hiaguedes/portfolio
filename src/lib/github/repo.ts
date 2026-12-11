import {Octokit} from '@octokit/rest'

// Build-time GitHub access (TD-06). Only runs during `next build` / CI; nothing reaches the browser.
export type RepoData = {
  owner: string
  repo: string
  description: string | null
  language: string | null
  stars: number
  pushedAt: string
  htmlUrl: string
}

export function parseRepoUrl(repoUrl: string): {owner: string; repo: string} {
  const url = new URL(repoUrl)
  if (url.hostname !== 'github.com') {
    throw new Error(`not a GitHub repository URL: ${repoUrl}`)
  }
  const [owner, repo] = url.pathname.split('/').filter(Boolean)
  if (!owner || !repo) {
    throw new Error(`cannot read owner/repo from: ${repoUrl}`)
  }
  return {owner, repo: repo.replace(/\.git$/, '')}
}

// Token comes from GITHUB_TOKEN in CI; without it the client falls back to unauthenticated limits.
export function createGithubClient(token: string | undefined = process.env.GITHUB_TOKEN): Octokit {
  return new Octokit({auth: token || undefined})
}

export async function fetchRepoData(octokit: Octokit, repoUrl: string): Promise<RepoData> {
  const {owner, repo} = parseRepoUrl(repoUrl)
  const {data} = await octokit.rest.repos.get({owner, repo})
  return {
    owner,
    repo,
    description: data.description ?? null,
    language: data.language ?? null,
    stars: data.stargazers_count,
    pushedAt: data.pushed_at ?? '',
    htmlUrl: data.html_url,
  }
}
