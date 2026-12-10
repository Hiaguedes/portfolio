import {defineCliConfig} from 'sanity/cli'

// CLI config: the CLI loads .env.local before evaluating this file.
export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID ?? '',
    dataset: process.env.SANITY_STUDIO_DATASET ?? 'production',
  },
})
