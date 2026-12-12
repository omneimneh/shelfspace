import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent } from 'storybook/test';
import { SkipLink } from './skip-link.tsx';

const meta = {
  component: SkipLink,
  args: { target: 'content' },
  decorators: [
    // The link is invisible until it has focus, so an empty story looks broken.
    (Story) => (
      // A transform keeps the fixed link inside this box on the docs page.
      <div className="min-h-32 transform-[translateZ(0)] p-4 pt-20">
        <Story />
        <p>This link is hidden. Click this text, then press Shift and Tab.</p>
      </div>
    ),
  ],
} satisfies Meta<typeof SkipLink>;

export default meta;

export const Focused: StoryObj<typeof meta> = {
  play: async ({ canvas }) => {
    await userEvent.tab();
    await expect(canvas.getByRole('link')).toHaveFocus();
  },
};
