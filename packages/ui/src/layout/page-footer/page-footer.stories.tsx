import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Logo } from '../logo/logo.tsx';
import { PageFooter } from './page-footer.tsx';

const link = (name: string) => (
  <a key={name} href="#footer">
    {name}
  </a>
);

const meta = {
  component: PageFooter,
  args: {
    intro: <Logo />,
    groups: [
      { title: 'Product', links: ['Features', 'Updates', 'Help'].map(link) },
      { title: 'Company', links: ['Team', 'Contact'].map(link) },
      { title: 'Legal', links: ['Terms', 'Privacy'].map(link) },
    ],
    legal: 'A short legal line.',
  },
} satisfies Meta<typeof PageFooter>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Footer: Story = {
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('navigation', { name: 'Product' }),
    ).toBeVisible();
  },
};
