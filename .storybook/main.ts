import type { StorybookConfig } from '@storybook/nextjs-vite'

// Local workbench only (TD-05): not published in v1.
const config: StorybookConfig = {
  framework: '@storybook/nextjs-vite',
  stories: ['../src/**/*.stories.@(ts|tsx)'],
  async viteFinal(config) {
    // Tailwind 4 has no PostCSS config in this project; the Vite plugin is the Vite-side entry.
    const { mergeConfig } = await import('vite')
    const { default: tailwindcss } = await import('@tailwindcss/vite')
    return mergeConfig(config, {
      plugins: [tailwindcss()],
    })
  },
}

export default config
