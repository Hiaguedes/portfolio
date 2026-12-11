import {z} from 'zod'
import {projectSchema, whoamiSchema, type Project, type Whoami} from './schema'

// A fetcher runs a GROQ query and resolves the raw result. The real one wraps @sanity/client;
// tests inject a fake so no network is involved.
export type Fetcher = (query: string) => Promise<unknown>

export const PROJECTS_QUERY = `*[_type == "project"] | order(order asc) {
  _id, name, "slug": slug.current, summary, stack, repoUrl, order,
  "socialImage": socialImage.asset->url
}`

export const WHOAMI_QUERY = `*[_type == "whoami"][0] {
  intro, timeline[] { period, title, body }, contactLinks[] { label, url },
  "resumeUrl": resume.asset->url
}`

// Throws a ZodError for any malformed document; callers at build time fail the build.
export async function getProjects(fetch: Fetcher): Promise<Project[]> {
  const raw = await fetch(PROJECTS_QUERY)
  return z.array(projectSchema).parse(raw)
}

export async function getWhoami(fetch: Fetcher): Promise<Whoami> {
  const raw = await fetch(WHOAMI_QUERY)
  return whoamiSchema.parse(raw)
}
