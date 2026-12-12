import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, userEvent } from 'storybook/test';
import { ChoiceGroup, type ChoiceGroupProps } from './choice-group.tsx';

function Example({ value: start, ...props }: ChoiceGroupProps) {
  const [value, setValue] = useState(start);
  return (
    <div className="p-6">
      <ChoiceGroup {...props} value={value} onChange={setValue} />
    </div>
  );
}

const meta = {
  component: ChoiceGroup,
  render: (args) => <Example {...args} />,
  args: {
    label: 'Size',
    options: ['Small', 'Medium', 'Large'],
    value: ['Small'],
    onChange: () => {},
  },
} satisfies Meta<typeof ChoiceGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const OneChoice: Story = {
  play: async ({ canvas }) => {
    const small = canvas.getByRole('radio', { name: 'Small' });
    const medium = canvas.getByRole('radio', { name: 'Medium' });
    await userEvent.click(medium);
    await expect(medium).toBeChecked();
    await expect(small).not.toBeChecked();

    await userEvent.click(medium);
    await expect(medium).toBeChecked();
  },
};

export const SeveralChoices: Story = {
  args: { label: 'Sizes', multiple: true },
  play: async ({ canvas }) => {
    const small = canvas.getByRole('button', { name: 'Small' });
    await userEvent.click(canvas.getByRole('button', { name: 'Medium' }));
    await expect(small).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(small);
    await expect(small).toHaveAttribute('aria-pressed', 'false');
  },
};

export const Tickets: Story = {
  args: {
    label: 'Sizes',
    variant: 'ticket',
    multiple: true,
    options: [
      { value: 'Small', detail: '12 left' },
      { value: 'Medium', detail: '3 left' },
      { value: 'Large', detail: '8 left' },
    ],
    value: ['Small'],
  },
  play: async ({ canvas }) => {
    const large = canvas.getByRole('button', { name: /Large/ });
    await userEvent.click(large);
    await expect(large).toHaveAttribute('aria-pressed', 'true');
  },
};

export const Cards: Story = {
  args: {
    label: 'Sizes',
    variant: 'card',
    options: [
      { value: 'Small', detail: 'Fits in a pocket.' },
      { value: 'Medium', detail: 'Fits in a bag.' },
    ],
    value: ['Small'],
  },
  play: async ({ canvas }) => {
    const medium = canvas.getByRole('radio', { name: /Medium/ });
    await userEvent.click(medium);
    await expect(medium).toBeChecked();
  },
};
