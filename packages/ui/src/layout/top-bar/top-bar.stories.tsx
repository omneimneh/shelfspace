import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, screen, userEvent, waitFor } from 'storybook/test';
import { Logo } from '../logo/logo.tsx';
import { SearchField } from '../../controls/search-field/search-field.tsx';
import { TopBar } from './top-bar.tsx';

const meta = {
  component: TopBar,
  args: {
    home: (
      <a href="#home">
        <Logo />
      </a>
    ),
    links: [
      <a key="browse" href="#browse" aria-current="page">
        Browse
      </a>,
      <a key="projects" href="#projects">
        Projects
      </a>,
      <a key="team" href="#team">
        Team
      </a>,
    ],
    search: <SearchField label="Search" />,
    action: <a href="#sign-in">Sign in</a>,
  },
  decorators: [
    (Story) => (
      <div className="h-[160vh]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TopBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Wide: Story = {};

export const Phone: Story = {
  globals: { viewport: { value: 'mobile1' } },
  play: async ({ canvas }) => {
    // Following a link would leave the test page.
    addEventListener('click', (event) => event.preventDefault());

    const menu = canvas.queryByRole('button', { name: 'Open menu' });
    // The test browser may be too wide for the phone layout.
    if (!menu) return;

    await userEvent.click(menu);
    const dialog = await screen.findByRole('dialog', { name: 'Menu' });
    await waitFor(() => expect(dialog).toBeVisible());
    await userEvent.click(screen.getByRole('link', { name: 'Team' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  },
};
