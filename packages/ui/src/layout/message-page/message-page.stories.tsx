import type { Meta, StoryObj } from '@storybook/react-vite';
import { MessagePage } from './message-page.tsx';

const meta = {
  component: MessagePage,
  args: {
    title: 'Page not found',
    children: 'Check the address, or start again.',
    action: <a href="#home">Back to the start</a>,
  },
} satisfies Meta<typeof MessagePage>;

export default meta;

export const WithAction: StoryObj<typeof meta> = {};
