import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor } from 'storybook/test';
import { posters } from '../../../.storybook/pictures.ts';
import { Button } from '../../controls/button/button.tsx';
import { Reel, type ReelProps } from './reel.tsx';

const colors = ['#e2502a', '#1238e8', '#86c440', '#f39a1f', '#8a4fc0'];
const items = [...posters, ...posters, ...posters].map((image, index) => ({
  key: String(index + 1),
  title: `Item ${index + 1}`,
  image,
  glow: colors[index % colors.length] ?? '#e2502a',
}));

function Example(props: ReelProps) {
  const [active, setActive] = useState(props.active);
  return <Reel {...props} active={active} onChange={setActive} />;
}

const meta = {
  component: Reel,
  parameters: { layout: 'fullscreen' },
  render: (args) => <Example {...args} />,
  args: {
    label: 'Items',
    items,
    active: '3',
    onChange: () => {},
    onOpen: fn(),
    spinText: 'Surprise me',
    details: <p>Details about the item</p>,
    actions: <Button>Open</Button>,
  },
} satisfies Meta<typeof Reel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Wheel: Story = {
  play: async ({ canvas }) => {
    const heading = canvas.getByRole('heading');
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }));
    await expect(heading).toHaveTextContent('Item 4');

    const strip = canvas.getByRole('slider', { name: 'Items' });
    strip.focus();
    await userEvent.keyboard('{Home}');
    await expect(heading).toHaveTextContent('Item 1');
    await expect(strip).toHaveAttribute('aria-valuetext', 'Item 1');

    // The wheel has no end.
    await userEvent.click(canvas.getByRole('button', { name: 'Previous' }));
    await expect(heading).toHaveTextContent('Item 15');
  },
};

export const Spin: Story = {
  play: async ({ canvas }) => {
    const heading = canvas.getByRole('heading');
    await userEvent.click(canvas.getByRole('button', { name: 'Surprise me' }));
    await waitFor(() => expect(heading).not.toHaveTextContent(/^Item 3$/), {
      timeout: 12_000,
    });
  },
};
