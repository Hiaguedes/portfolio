import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { HeroEditor } from './hero-editor'

const meta = {
  title: 'Components/HeroEditor',
  component: HeroEditor,
  args: {
    json: JSON.stringify({ name: 'Hiago', role: 'Software engineer' }, null, 2),
  },
} satisfies Meta<typeof HeroEditor>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
