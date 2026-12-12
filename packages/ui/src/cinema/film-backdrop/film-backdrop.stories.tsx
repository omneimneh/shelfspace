import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor } from 'storybook/test';
import { FilmBackdrop } from './film-backdrop.tsx';

const meta = {
  component: FilmBackdrop,
  args: { children: <div className="h-screen" /> },
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof FilmBackdrop>;

export default meta;

export const Playing: StoryObj<typeof meta> = {
  play: async ({ canvasElement }) => {
    const film = canvasElement.querySelector('canvas');
    // The default size is 300 by 150 until the first picture is drawn.
    await waitFor(() => expect(film?.width).not.toBe(300));
  },
};
