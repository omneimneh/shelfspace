import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fireEvent, fn, userEvent, waitFor } from 'storybook/test';
import { posters } from '../../../.storybook/pictures.ts';
import { Shelf, ShelfItem } from './shelf.tsx';

const openCredit = fn();

const items = Array.from({ length: 15 }, (_, index) => {
  const poster = posters[index % posters.length];
  if (!poster) throw new Error('No sample poster');
  return (
    <ShelfItem
      key={`movie-${index + 1}`}
      link={<a href="#movie">{`Movie ${index + 1}`}</a>}
      details={<span>{1950 + index}</span>}
      image={poster}
      glow="#e2502a"
      note={
        index === 1 ? (
          <button type="button" onClick={openCredit}>
            Poster: A. Author
          </button>
        ) : undefined
      }
    />
  );
});

const meta = {
  component: Shelf,
  args: { title: 'Thrillers', children: items },
} satisfies Meta<typeof Shelf>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Full: Story = {
  play: async ({ canvas, canvasElement }) => {
    const edges = [...canvasElement.querySelectorAll('li > :last-child')].map(
      (edge) => Math.round(edge.getBoundingClientRect().top),
    );
    await expect(new Set(edges).size).toBe(1);

    const back = canvas.getByRole('button', { name: /back/, hidden: true });
    const forward = canvas.getByRole('button', {
      name: /forward/,
      hidden: true,
    });
    await expect(back).toBeDisabled();
    forward.click();
    await waitFor(() => expect(back).toBeEnabled());
  },
};

export const UnfinishedItems: Story = {
  args: {
    children: [
      <ShelfItem
        key="dim"
        link={<a href="#dim">Not ready</a>}
        details={<span>1950</span>}
        image={posters[0]}
        isDim
        glow="#e2502a"
      />,
      <ShelfItem
        key="empty"
        link={<a href="#empty">No image</a>}
        details={<span>1951</span>}
        glow="#e2502a"
      />,
    ],
  },
};

/** A credit link must stay reachable, although the whole card is a link. */
export const CreditIsClickable: Story = {
  play: async ({ canvas }) => {
    const credit = canvas.getByRole('button', { name: 'Poster: A. Author' });
    await userEvent.click(credit);
    await expect(openCredit).toHaveBeenCalledOnce();
  },
};

/** A drag scrolls the shelf, and letting go over a link must not open it. */
export const Draggable: Story = {
  play: async ({ canvas }) => {
    openCredit.mockClear();
    const credit = canvas.getByRole('button', { name: 'Poster: A. Author' });
    const list = canvas.getByRole('list');
    const mouse = { pointerType: 'mouse', button: 0 };
    fireEvent.pointerDown(credit, { ...mouse, clientX: 400 });
    fireEvent.pointerMove(window, { ...mouse, clientX: 100 });
    fireEvent.pointerUp(window, { ...mouse, clientX: 100 });
    fireEvent.click(credit);
    await expect(openCredit).not.toHaveBeenCalled();
    await expect(list.scrollLeft).toBeGreaterThan(200);

    await waitFor(() => {
      fireEvent.click(credit);
      expect(openCredit).toHaveBeenCalled();
    });
  },
};

/** A throw glides on, lights up the item below the mouse, and lines up. */
export const Throwable: Story = {
  play: async ({ canvas }) => {
    const list = canvas.getByRole('list');
    const { left, top, height } = list.getBoundingClientRect();
    const mouse = {
      pointerType: 'mouse',
      button: 0,
      clientY: top + height / 2,
    };
    let clientX = left + 300;
    fireEvent.pointerDown(list, { ...mouse, clientX });
    for (let step = 0; step < 6; step++) {
      clientX -= 30;
      await new Promise(requestAnimationFrame);
      fireEvent.pointerMove(window, { ...mouse, clientX });
    }
    fireEvent.pointerUp(window, { ...mouse, clientX });
    const released = list.scrollLeft;

    await waitFor(
      () => expect(list.scrollLeft).toBeGreaterThan(released + 50),
      { timeout: 4000 },
    );
    await expect(list.querySelectorAll('[data-hovered]')).toHaveLength(1);
    // A slow computer can pause the glide, so both must hold together.
    await waitFor(
      () => {
        expect(list).not.toHaveAttribute('data-moving');
        expect(list.querySelector('[data-hovered]')).toBeNull();
      },
      { timeout: 4000 },
    );
  },
};

export const Short: Story = {
  args: { children: items.slice(0, 2) },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole('button', { name: /Scroll/ })).toBeNull();
  },
};

export const Empty: Story = {
  args: { children: [], empty: 'Pick a service to fill this shelf.' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/Pick a service/)).toBeVisible();
    await expect(canvas.queryByRole('list')).toBeNull();
  },
};
