import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {schemaTypes} from './sanity/schemaTypes'

// Studio config (`npx sanity dev`). Project id and dataset come from env (.env.local),
// so no Sanity account data is committed. See .env.example.
export default defineConfig({
  name: 'default',
  title: 'Portfolio content',
  projectId: process.env.SANITY_STUDIO_PROJECT_ID ?? '',
  dataset: process.env.SANITY_STUDIO_DATASET ?? 'production',
  basePath: '/studio',
  plugins: [structureTool()],
  schema: {types: schemaTypes},
})
