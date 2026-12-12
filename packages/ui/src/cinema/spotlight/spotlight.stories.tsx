import type { Meta, StoryObj } from '@storybook/react-vite';
import { drawPicture } from '../../../.storybook/pictures.ts';
import { Spotlight } from './spotlight.tsx';

const meta = {
  component: Spotlight,
  args: {
    label: 'Item',
    image: { src: drawPicture('#1238e8', 440, 660), width: 440, height: 660 },
    glow: '#1238e8',
    note: 'Image: Ada Lovelace',
    children: <h1 className="title text-8xl">Item title</h1>,
  },
} satisfies Meta<typeof Spotlight>;

export default meta;

export const Cover: StoryObj<typeof meta> = {};
