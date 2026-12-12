import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent } from 'storybook/test';
import { TextField } from './text-field.tsx';

const meta = {
  component: TextField,
  args: { label: 'Name', name: 'name' },
} satisfies Meta<typeof TextField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithHint: Story = {
  args: { hint: 'Other people may see this.' },
  play: async ({ canvas }) => {
    const field = canvas.getByRole('textbox', { name: 'Name' });
    await userEvent.type(field, 'Ada');
    await expect(field).toHaveValue('Ada');
    await expect(field).toHaveAccessibleDescription(
      'Other people may see this.',
    );
  },
};

export const WithError: Story = {
  args: { hint: 'Other people may see this.', error: 'Enter a name.' },
  play: async ({ canvas }) => {
    const field = canvas.getByRole('textbox', { name: 'Name' });
    await expect(field).toBeInvalid();
    await expect(field).toHaveAccessibleDescription('Enter a name.');
  },
};
