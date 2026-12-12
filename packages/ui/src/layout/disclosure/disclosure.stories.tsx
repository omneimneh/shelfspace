import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent } from 'storybook/test';
import { Disclosure } from './disclosure.tsx';

const meta = {
  component: Disclosure,
  args: { title: 'More options', note: '2 chosen', children: 'The details' },
  decorators: [
    (Story) => (
      <div className="p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Disclosure>;

export default meta;

export const Closed: StoryObj<typeof meta> = {
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: /More options/ });
    await expect(canvas.getByText('The details')).not.toBeVisible();
    await userEvent.click(button);
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(canvas.getByText('The details')).toBeVisible();
  },
};

export const Open: StoryObj<typeof meta> = { args: { defaultOpen: true } };
