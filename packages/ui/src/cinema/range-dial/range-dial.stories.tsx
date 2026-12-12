import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fireEvent, userEvent, waitFor } from 'storybook/test';
import { RangeDial, type RangeDialProps } from './range-dial.tsx';

function Example(props: RangeDialProps) {
  const [value, setValue] = useState(props.value);
  return <RangeDial {...props} value={value} onChange={setValue} />;
}

const meta = {
  component: RangeDial,
  render: (args) => <Example {...args} />,
  args: {
    labels: { both: 'Years', start: 'First year', end: 'Last year' },
    limits: [1920, 2026],
    value: [1955, 1964],
    onChange: () => {},
    describe: ([start, end]) => `${end - start + 1} years`,
    amounts: new Map([
      [1925, 1],
      [1931, 2],
      [1946, 3],
      [1959, 4],
      [1960, 3],
      [2012, 1],
      [2024, 2],
    ]),
  },
} satisfies Meta<typeof RangeDial>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Years: Story = {
  play: async ({ canvas }) => {
    const years = canvas.getByRole('slider', { name: 'Years' });
    const last = canvas.getByRole('slider', { name: 'Last year' });

    years.focus();
    await userEvent.keyboard('{PageUp}');
    await expect(years).toHaveAttribute('aria-valuenow', '1965');
    await expect(last).toHaveAttribute('aria-valuenow', '1974');

    last.focus();
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => expect(canvas.getByText('1965–1975')).toBeVisible());
    await expect(canvas.getByText('11 years')).toBeVisible();
  },
};

/** A press on the strip brings the window there and keeps its length. */
export const PressToTravel: Story = {
  play: async ({ canvas }) => {
    const years = canvas.getByRole('slider', { name: 'Years' });
    const strip = years.parentElement?.parentElement as HTMLElement;
    const { left, width } = strip.getBoundingClientRect();
    await fireEvent.click(strip, {
      clientX: left + (width * 81) / 107,
    });
    await expect(years).toHaveAttribute('aria-valuenow', '1996');
    await waitFor(() => expect(canvas.getByText('1996–2005')).toBeVisible(), {
      timeout: 3000,
    });
  },
};
