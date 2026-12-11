// Social preview resolution (TD-06): the curated image from content wins; otherwise the
// generated card for the project slug is used. The card itself is produced by a later SI.
export type SocialImage = {kind: 'curated'; url: string} | {kind: 'generated'; slug: string}

export function resolveSocialImage(project: {slug: string; socialImage?: string | null}): SocialImage {
  return project.socialImage
    ? {kind: 'curated', url: project.socialImage}
    : {kind: 'generated', slug: project.slug}
}
