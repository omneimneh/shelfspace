import type { Meta, StoryObj } from '@storybook/react-vite';
import { posters } from '../../../.storybook/pictures.ts';
import { PosterFan } from './poster-fan.tsx';

const meta = {
  component: PosterFan,
  args: { posters },
} satisfies Meta<typeof PosterFan>;

export default meta;

export const Fan: StoryObj<typeof meta> = {};
