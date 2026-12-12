import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent } from 'storybook/test';
import { Button } from './button.tsx';
import { Plus } from '../../foundations/icons.ts';

const meta = {
  component: Button,
  args: { onClick: fn(), children: 'Save changes' },
  parameters: { layout: 'centered' },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  play: async ({ canvas, args }) => {
    canvas.getByRole('button').focus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};

export const Secondary: Story = { args: { variant: 'secondary' } };

export const WithIcon: Story = {
  args: {
    children: (
      <>
        <Plus aria-hidden="true" />
        Add item
      </>
    ),
  },
};

export const AsLink: Story = {
  args: { asChild: true, children: <a href="#save">Save changes</a> },
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: 'Save changes' });
    await expect(link).not.toHaveAttribute('type');
  },
};
