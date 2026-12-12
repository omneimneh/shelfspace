import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent } from 'storybook/test';
import { drawPicture } from '../../../.storybook/pictures.ts';
import { SuggestField } from './suggest-field.tsx';

const all = ['Blue hour', 'Blueprint', 'Red line'].map((title, index) => ({
  value: title.toLowerCase().replace(' ', '-'),
  title,
  detail: `${1950 + index}, Ada Lovelace`,
  image: {
    src: drawPicture(['#1238e8', '#0d8f74', '#c8321e'][index] ?? '', 440, 660),
    width: 440,
    height: 660,
  },
}));

const submit = fn((event: { preventDefault: () => void }) =>
  event.preventDefault(),
);

const meta = {
  component: SuggestField,
  args: {
    label: 'Search items',
    name: 'q',
    suggestions: [],
    onSearch: fn(),
    onPick: fn(),
  },
  decorators: [
    (Story) => (
      <form onSubmit={submit} className="min-h-96 max-w-sm p-4">
        <Story />
      </form>
    ),
  ],
  render: function Render(args) {
    const [words, setWords] = useState('');
    return (
      <SuggestField
        {...args}
        suggestions={all.filter(
          ({ title }) => words && title.toLowerCase().includes(words),
        )}
        onSearch={(next) => {
          args.onSearch(next);
          setWords(next.toLowerCase());
        }}
      />
    );
  },
} satisfies Meta<typeof SuggestField>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Open: Story = {
  play: async ({ canvas }) => {
    const field = canvas.getByRole('combobox', { name: 'Search items' });
    await userEvent.type(field, 'blue');
    await expect(await canvas.findAllByRole('option')).toHaveLength(2);
  },
};

export const PickByKeyboard: Story = {
  play: async ({ canvas, args }) => {
    const field = canvas.getByRole('combobox', { name: 'Search items' });
    await userEvent.type(field, 'blue');
    await canvas.findAllByRole('option');
    await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    await expect(args.onPick).toHaveBeenCalledWith('blueprint');
    await expect(field).toHaveValue('');
  },
};

export const EnterSearches: Story = {
  play: async ({ canvas, args }) => {
    submit.mockClear();
    const field = canvas.getByRole('combobox', { name: 'Search items' });
    await userEvent.type(field, 'blue');
    await canvas.findAllByRole('option');
    await userEvent.keyboard('{Enter}');
    await expect(submit).toHaveBeenCalledOnce();
    await expect(args.onPick).not.toHaveBeenCalled();
    await expect(field).toHaveValue('blue');
  },
};
