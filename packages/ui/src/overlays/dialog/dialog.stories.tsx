import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, screen, userEvent, waitFor } from 'storybook/test';
import { Button } from '../../controls/button/button.tsx';
import { Dialog, type DialogProps } from './dialog.tsx';
import { Switch } from '../../controls/switch/switch.tsx';

function Example(props: DialogProps) {
  const [open, setOpen] = useState(false);
  const [on, setOn] = useState(false);
  return (
    <div className="p-6">
      <Button onClick={() => setOpen(true)}>Open</Button>
      <Dialog {...props} open={open} onClose={() => setOpen(false)}>
        <Switch
          label="Notifications"
          description="Get an email when something changes."
          checked={on}
          onChange={setOn}
        />
      </Dialog>
    </div>
  );
}

const meta = {
  component: Dialog,
  render: (args) => <Example {...args} />,
  args: {
    title: 'Settings',
    open: false,
    onClose: () => {},
    children: null,
  },
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Panel: Story = {
  play: async ({ canvas }) => {
    const open = canvas.getByRole('button', { name: 'Open' });
    await userEvent.click(open);
    const dialog = await screen.findByRole('dialog', {
      name: 'Settings',
    });
    await waitFor(() =>
      expect(dialog.contains(document.activeElement)).toBe(true),
    );

    const option = screen.getByRole('checkbox', { name: /Notifications/ });
    await userEvent.click(option);
    await expect(option).toBeChecked();

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await waitFor(() => expect(open).toHaveFocus());
  },
};

export const Fullscreen: Story = { args: { variant: 'fullscreen' } };

export const Media: Story = { args: { title: 'Video', variant: 'media' } };
