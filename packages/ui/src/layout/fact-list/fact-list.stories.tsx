import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { FactList } from './fact-list.tsx';

const meta = {
  component: FactList,
  args: {
    facts: [
      { name: 'Author', value: 'Ada Lovelace' },
      { name: 'Country', value: 'United Kingdom' },
      { name: 'Editor', value: undefined },
    ],
  },
} satisfies Meta<typeof FactList>;

export default meta;

export const Facts: StoryObj<typeof meta> = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Ada Lovelace')).toBeVisible();
    await expect(canvas.queryByText('Editor')).toBeNull();
  },
};
