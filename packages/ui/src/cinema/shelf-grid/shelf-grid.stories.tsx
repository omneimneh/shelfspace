import type { Meta, StoryObj } from '@storybook/react-vite';
import { posters } from '../../../.storybook/pictures.ts';
import { ShelfItem } from '../shelf/shelf.tsx';
import { ShelfGrid, ShelfGridSkeleton } from './shelf-grid.tsx';

const meta = {
  component: ShelfGrid,
  args: {
    label: 'Items',
    children: [...posters, ...posters, ...posters].map((image, index) => (
      <ShelfItem
        key={index}
        link={<a href="#item">Item {index + 1}</a>}
        details={<span>2026</span>}
        image={image}
        glow="#e2502a"
      />
    )),
  },
} satisfies Meta<typeof ShelfGrid>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Items: Story = {};
export const Busy: Story = { args: { busy: true } };

export const Loading: StoryObj = { render: () => <ShelfGridSkeleton /> };
