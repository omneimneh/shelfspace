import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent } from 'storybook/test';
import { TextArea } from './text-area.tsx';

const meta = {
  component: TextArea,
  args: { label: 'Guests', name: 'guests', hint: 'One name on each line.' },
} satisfies Meta<typeof TextArea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const GrowsWithText: Story = {
  play: async ({ canvas }) => {
    const field = canvas.getByRole('textbox', { name: 'Guests' });
    await expect(field).toHaveAccessibleDescription('One name on each line.');
    const { height } = field.getBoundingClientRect();
    await userEvent.type(
      field,
      'Ada{Enter}Cora{Enter}Mia{Enter}Nora{Enter}Eli',
    );
    await expect(field.getBoundingClientRect().height).toBeGreaterThan(height);
  },
};

export const WithError: Story = {
  args: { error: 'Enter a name.' },
  play: async ({ canvas }) => {
    const field = canvas.getByRole('textbox', { name: 'Guests' });
    await expect(field).toBeInvalid();
    await expect(field).toHaveAccessibleDescription('Enter a name.');
  },
};
