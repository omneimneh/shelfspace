import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent } from 'storybook/test';
import { Switch } from './switch.tsx';

const meta = {
  component: Switch,
  args: {
    label: 'Notifications',
    description: 'Get an email when something changes.',
    checked: false,
    onChange: fn(),
  },
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Off: Story = {
  play: async ({ canvas, args }) => {
    canvas.getByRole('checkbox').focus();
    await userEvent.keyboard(' ');
    await expect(args.onChange).toHaveBeenCalledWith(true);
  },
};

export const AlwaysOn: Story = {
  args: { checked: true, disabled: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('checkbox')).toBeDisabled();
  },
};

export const InForm: Story = {
  args: { name: 'option', value: 'email', defaultChecked: true },
  render: ({ checked: _, ...args }) => (
    <form aria-label="Settings">
      <Switch {...args} />
    </form>
  ),
  play: async ({ canvas }) => {
    const form = canvas.getByRole<HTMLFormElement>('form');
    await expect(new FormData(form).getAll('option')).toEqual(['email']);
    await userEvent.click(canvas.getByRole('checkbox'));
    await expect(new FormData(form).getAll('option')).toEqual([]);
  },
};
