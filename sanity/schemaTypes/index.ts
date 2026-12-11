import {defineField, defineType} from 'sanity'

// TD-03: editorial content in Sanity. Copy is localized (en + pt) with explicit fields
// per locale, so the access layer can validate both languages at build time.

export const localeString = defineType({
  name: 'localeString',
  title: 'Localized string',
  type: 'object',
  fields: [
    defineField({name: 'en', title: 'English', type: 'string', validation: (r) => r.required()}),
    defineField({name: 'pt', title: 'Português', type: 'string', validation: (r) => r.required()}),
  ],
})

export const project = defineType({
  name: 'project',
  title: 'Project',
  type: 'document',
  fields: [
    defineField({name: 'name', title: 'Name', type: 'string', validation: (r) => r.required()}),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {source: 'name'},
      validation: (r) => r.required(),
    }),
    defineField({name: 'summary', title: 'Summary', type: 'localeString', validation: (r) => r.required()}),
    defineField({
      name: 'stack',
      title: 'Stack',
      type: 'array',
      of: [{type: 'string'}],
    }),
    defineField({name: 'repoUrl', title: 'Repository URL', type: 'url'}),
    defineField({
      name: 'socialImage',
      title: 'Social preview image',
      type: 'image',
      description: 'Optional. Leave empty to use the generated card.',
    }),
    defineField({name: 'order', title: 'Order', type: 'number', validation: (r) => r.required().integer()}),
  ],
  orderings: [{title: 'Order', name: 'orderAsc', by: [{field: 'order', direction: 'asc'}]}],
})

// Singleton: exactly one document, used by /whoami (timeline, resume copy, contact links).
export const whoami = defineType({
  name: 'whoami',
  title: 'Who am I',
  type: 'document',
  fields: [
    defineField({name: 'intro', title: 'Intro', type: 'localeString', validation: (r) => r.required()}),
    defineField({
      name: 'timeline',
      title: 'Timeline',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'timelineItem',
          fields: [
            defineField({name: 'period', title: 'Period', type: 'string', validation: (r) => r.required()}),
            defineField({name: 'title', title: 'Title', type: 'localeString', validation: (r) => r.required()}),
            defineField({name: 'body', title: 'Body', type: 'localeString'}),
          ],
        },
      ],
    }),
    defineField({
      name: 'contactLinks',
      title: 'Contact links',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'contactLink',
          fields: [
            defineField({name: 'label', title: 'Label', type: 'string', validation: (r) => r.required()}),
            defineField({name: 'url', title: 'URL', type: 'url', validation: (r) => r.required()}),
          ],
        },
      ],
    }),
    defineField({
      name: 'resume',
      title: 'Resume (PDF)',
      type: 'file',
      description: 'Optional. Shown as a download link on /whoami when uploaded.',
      options: {accept: 'application/pdf'},
    }),
  ],
})

export const schemaTypes = [localeString, project, whoami]
