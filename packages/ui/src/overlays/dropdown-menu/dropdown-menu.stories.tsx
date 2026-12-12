import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen, userEvent, waitFor } from 'storybook/test';
import { DropdownMenu } from './dropdown-menu.tsx';

const archive = fn();

const meta = {
  component: DropdownMenu,
  args: {
    label: 'Ada Lovelace',
    className: 'inline-flex min-h-11 items-center px-4 font-semibold',
    items: [
      { text: 'Projects', link: <a href="#projects">Projects</a> },
      { text: 'Archive', onSelect: archive },
    ],
  },
} satisfies Meta<typeof DropdownMenu>;

export default meta;

export const Keyboard: StoryObj<typeof meta> = {
  play: async ({ canvas }) => {
    archive.mockClear();
    const trigger = canvas.getByRole('button', { name: 'Ada Lovelace' });
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(screen.getByRole('menu')).toHaveFocus());
    await expect(
      screen.getByRole('menuitem', { name: 'Projects' }),
    ).toHaveAttribute('href', '#projects');
    await userEvent.keyboard('{End}{Enter}');
    await waitFor(() => expect(archive).toHaveBeenCalledOnce());
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
  },
};
