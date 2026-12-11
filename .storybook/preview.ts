import type { Preview } from '@storybook/nextjs-vite'

// Same global stylesheet the app uses, so stories render with the real Tailwind theme.
import '../src/app/globals.css'

const preview: Preview = {
  parameters: {
    layout: 'padded',
  },
}

export default preview
