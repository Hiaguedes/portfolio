// Build-time source of the hero "Editor" JSON (TD-02). The file is the info.json published with the
// `hiaguedes` npm package. It is kept exactly as published: no translation, no reshaping.
export const HERO_JSON_URL = 'https://unpkg.com/hiaguedes/info.json'

export type HeroJsonFetch = (url: string) => Promise<string>

const defaultFetch: HeroJsonFetch = async (url) => {
  const res = await fetch(url)
  if (!res.ok) {
    throw new Error(`hero JSON request failed: ${res.status} ${url}`)
  }
  return res.text()
}

// Returns the raw text as published. Throws if it is not valid JSON, so a broken publish fails the build.
export async function fetchHeroJson(fetchText: HeroJsonFetch = defaultFetch): Promise<string> {
  const raw = await fetchText(HERO_JSON_URL)
  JSON.parse(raw)
  return raw
}
