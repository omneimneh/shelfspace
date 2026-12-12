import type { Meta, StoryObj } from '@storybook/react-vite';
import { drawPicture } from '../../../.storybook/pictures.ts';
import { Button, IconButton } from '../../controls/button/button.tsx';
import { X } from '../../foundations/icons.ts';
import { TicketCard } from './ticket-card.tsx';

const meta = {
  component: TicketCard,
  args: {
    link: <a href="#item">Item title</a>,
    image: { src: drawPicture('#1238e8', 440, 660), width: 440, height: 660 },
    glow: '#1238e8',
    details: '1958, by Ada Lovelace',
    action: (
      <Button size="small" variant="secondary">
        Mark done
      </Button>
    ),
    stub: (
      <IconButton label="Remove Item title">
        <X aria-hidden="true" />
      </IconButton>
    ),
  },
  decorators: [
    (Story) => (
      <div className="max-w-xl p-6">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TicketCard>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Ticket: Story = {};
export const Leaving: Story = { args: { isDim: true } };
export const LongTitle: Story = {
  args: {
    link: <a href="#item">A very long title that needs more than two lines</a>,
    action: undefined,
  },
};
