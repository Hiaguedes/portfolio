import {describe, expect, it} from 'vitest'
import {resolveSocialImage} from './social-image'

describe('resolveSocialImage', () => {
  it('prefers the curated image when the project has one', () => {
    const image = resolveSocialImage({
      slug: 'portfolio',
      socialImage: 'https://cdn.sanity.io/images/gx84p4vs/production/abc-1200x630.png',
    })
    expect(image).toEqual({
      kind: 'curated',
      url: 'https://cdn.sanity.io/images/gx84p4vs/production/abc-1200x630.png',
    })
  })

  it('falls back to the generated card when the curated image is null', () => {
    expect(resolveSocialImage({slug: 'portfolio', socialImage: null})).toEqual({
      kind: 'generated',
      slug: 'portfolio',
    })
  })

  it('falls back to the generated card when the curated image is absent', () => {
    expect(resolveSocialImage({slug: 'cli-tool'})).toEqual({kind: 'generated', slug: 'cli-tool'})
  })
})
