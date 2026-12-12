import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent } from 'storybook/test';
import { frames } from '../../../.storybook/pictures.ts';
import { FilmStrip } from './film-strip.tsx';

const meta = {
  component: FilmStrip,
  args: { label: 'Choose a movie', frames, active: 0, onChange: fn() },
  parameters: { layout: 'centered' },
} satisfies Meta<typeof FilmStrip>;

export default meta;

export const Strip: StoryObj<typeof meta> = {
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Movie 3' }));
    await expect(args.onChange).toHaveBeenCalledWith(2);
  },
};
