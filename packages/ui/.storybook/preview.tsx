import type { Preview } from '@storybook/react-vite';
import '../src/foundations/styles.css';
import { theme } from './theme.ts';

export default {
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    backgrounds: { disable: true },
    docs: { theme },
  },
} satisfies Preview;
