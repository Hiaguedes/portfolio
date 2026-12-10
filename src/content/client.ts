import {createClient} from '@sanity/client'
import type {Fetcher} from './fetchers'

// Build-time Sanity fetcher. apiVersion is hard-coded (never derived from the date) and
// useCdn is false so builds always read the latest published content.
export function createSanityFetcher(
  env: Record<string, string | undefined> = process.env,
): Fetcher {
  const projectId = env.NEXT_PUBLIC_SANITY_PROJECT_ID
  const dataset = env.NEXT_PUBLIC_SANITY_DATASET ?? 'production'
  if (!projectId) {
    throw new Error('NEXT_PUBLIC_SANITY_PROJECT_ID is not set; see .env.example')
  }
  const client = createClient({projectId, dataset, apiVersion: '2025-02-06', useCdn: false})
  return (query) => client.fetch(query)
}
