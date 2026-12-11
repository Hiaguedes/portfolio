import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { Card, CardContent, CardHeader, CardTitle } from './card'

const meta = {
  title: 'UI/Card',
  component: Card,
} satisfies Meta<typeof Card>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <Card className="max-w-sm">
      <CardHeader>
        <CardTitle>Project</CardTitle>
      </CardHeader>
      <CardContent>Card content on the card token surface.</CardContent>
    </Card>
  ),
}
