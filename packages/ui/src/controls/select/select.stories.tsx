import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen, userEvent, waitFor } from 'storybook/test';
import { Select } from './select.tsx';

const meta = {
  component: Select,
  args: {
    label: 'Size',
    name: 'size',
    defaultValue: 's',
    onChange: fn(),
    options: [
      { value: 's', text: 'Small' },
      { value: 'm', text: 'Medium' },
      { value: 'l', text: 'Extra large' },
    ],
  },
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Field: Story = {
  play: async ({ args, canvas }) => {
    const select = canvas.getByRole('combobox', { name: 'Size' });
    await userEvent.click(select);
    await userEvent.click(
      await screen.findByRole('option', { name: 'Medium' }),
    );
    await expect(args.onChange).toHaveBeenCalledWith('m');
    await expect(select).toHaveTextContent('Medium');
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
  },
};

export const Keyboard: Story = {
  play: async ({ args, canvas }) => {
    const select = canvas.getByRole('combobox', { name: 'Size' });
    select.focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(screen.getByRole('listbox')).toHaveFocus());
    await userEvent.keyboard('{End}{Enter}');
    await waitFor(() => expect(select).toHaveTextContent('Extra large'));
    await expect(args.onChange).toHaveBeenCalledWith('l');
    await waitFor(() => expect(select).toHaveFocus());
  },
};

export const InAForm: Story = {
  render: (args) => (
    <form aria-label="Order">
      <Select {...args} />
    </form>
  ),
  play: async ({ canvas }) => {
    const form = canvas.getByRole<HTMLFormElement>('form');
    await expect(new FormData(form).get('size')).toBe('s');
    await userEvent.click(canvas.getByRole('combobox'));
    await userEvent.click(
      await screen.findByRole('option', { name: 'Medium' }),
    );
    await waitFor(() => expect(new FormData(form).get('size')).toBe('m'));
  },
};

export const InASentence: Story = {
  args: { variant: 'inline' },
  render: (args) => (
    <p className="title text-6xl leading-tight">
      Show me <Select {...args} /> things
    </p>
  ),
};

export const BetweenTextFields: Story = {
  args: {
    variant: 'form',
    defaultValue: undefined,
    placeholder: 'Pick a size',
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('combobox')).toHaveTextContent('Pick a size');
  },
};
