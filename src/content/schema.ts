import {z} from 'zod'

// Typed shapes for Sanity documents (TD-03). Parsing rejects malformed documents at build time.

const localeString = z.object({
  en: z.string().min(1),
  pt: z.string().min(1),
})

export const projectSchema = z.object({
  _id: z.string().min(1),
  name: z.string().min(1),
  slug: z.string().min(1),
  summary: localeString,
  stack: z.array(z.string()),
  // Sanity sends null for an empty url field.
  repoUrl: z.url().nullish(),
  // Curated social preview image (Sanity CDN url); null when none was uploaded.
  socialImage: z.url().nullish(),
  order: z.number().int(),
})

// Sanity returns `null` for array fields that were never filled in; treat that as an empty list.
const emptyIfNull = <T extends z.ZodType>(item: T) =>
  z
    .array(item)
    .nullish()
    .transform((value) => value ?? [])

export const whoamiSchema = z.object({
  intro: localeString,
  timeline: emptyIfNull(
    z.object({
      period: z.string().min(1),
      title: localeString,
      body: localeString.optional(),
    }),
  ),
  contactLinks: emptyIfNull(
    z.object({
      label: z.string().min(1),
      url: z.url(),
    }),
  ),
  // Resume PDF (Sanity CDN url); null when no file was uploaded.
  resumeUrl: z.url().nullish(),
})

export type Project = z.infer<typeof projectSchema>
export type Whoami = z.infer<typeof whoamiSchema>
