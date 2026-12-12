import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fireEvent, userEvent, waitFor } from 'storybook/test';
import { frames } from '../../../.storybook/pictures.ts';
import { FilmStrip } from '../film-strip/film-strip.tsx';
import { Scene } from './scene.tsx';

function Example() {
  const [active, setActive] = useState(0);
  return (
    <Scene
      label="Featured movies"
      frames={frames}
      active={active}
      onChange={setActive}
    >
      <div className="gutter pb-8">
        <h1 className="mb-6 title text-8xl">{frames[active]?.title}</h1>
        <FilmStrip
          label="Choose a featured movie"
          frames={frames}
          active={active}
          onChange={setActive}
        />
      </div>
    </Scene>
  );
}

const meta = { component: Scene, render: () => <Example /> } satisfies Meta<
  typeof Scene
>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithFilmStrip: Story = {
  args: { label: 'Featured movies', frames, active: 0, children: null },
  play: async ({ canvas }) => {
    const second = canvas.getByRole('button', { name: 'Movie 2' });
    await userEvent.click(second);
    await expect(second).toHaveAttribute('aria-pressed', 'true');
    await expect(canvas.getByRole('heading')).toHaveTextContent('Movie 2');

    const heading = canvas.getByRole('heading');
    const swipe = { isPrimary: true, pointerId: 1, clientY: 100 };
    fireEvent.pointerDown(heading, { ...swipe, clientX: 300 });
    fireEvent.pointerMove(window, { ...swipe, clientX: 180 });
    await waitFor(() => expect(heading).toHaveTextContent('Movie 3'));
  },
};
