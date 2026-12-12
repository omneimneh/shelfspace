import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent } from 'storybook/test';
import { SearchField } from './search-field.tsx';

const meta = {
  component: SearchField,
  args: { label: 'Search', name: 'q' },
} satisfies Meta<typeof SearchField>;

export default meta;

export const Typing: StoryObj<typeof meta> = {
  play: async ({ canvas }) => {
    const field = canvas.getByRole('searchbox', { name: 'Search' });
    await userEvent.type(field, 'blue');
    await expect(field).toHaveValue('blue');
  },
};
