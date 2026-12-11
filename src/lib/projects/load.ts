import type {Octokit} from '@octokit/rest'
import {getProjects, type Fetcher} from '@/content/fetchers'
import type {Project} from '@/content/schema'
import {fetchRepoData, type RepoData} from '@/lib/github/repo'
import {resolveSocialImage, type SocialImage} from '@/lib/github/social-image'

// A project as the pages render it: Sanity content plus build-time GitHub data (TD-06).
export type ProjectEntry = Project & {repo: RepoData | null; social: SocialImage}

// Runs at build time only. A project without a repo URL gets repo: null; a failed GitHub request
// rejects, so the build fails instead of publishing partial data.
export async function loadProjectEntries(fetchContent: Fetcher, octokit: Octokit): Promise<ProjectEntry[]> {
  const projects = await getProjects(fetchContent)
  return Promise.all(
    projects.map(async (project) => ({
      ...project,
      repo: project.repoUrl ? await fetchRepoData(octokit, project.repoUrl) : null,
      social: resolveSocialImage(project),
    })),
  )
}
