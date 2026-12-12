import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { LoadingLine } from './loading-line.tsx';

const meta = {
  component: LoadingLine,
  args: { isLoading: true },
} satisfies Meta<typeof LoadingLine>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Loading: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('status')).toHaveTextContent('Loading');
  },
};

export const Idle: Story = { args: { isLoading: false } };
