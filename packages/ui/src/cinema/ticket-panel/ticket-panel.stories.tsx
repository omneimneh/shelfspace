import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../../controls/button/button.tsx';
import { TextField } from '../../controls/text-field/text-field.tsx';
import { TicketPanel } from './ticket-panel.tsx';

const meta = {
  component: TicketPanel,
  args: {
    children: (
      <div className="grid gap-4">
        <h2 className="title text-6xl">Settings</h2>
        <TextField label="Name" />
        <Button>Save changes</Button>
      </div>
    ),
  },
  decorators: [
    (Story) => (
      <div className="max-w-md p-6 pb-10">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TicketPanel>;

export default meta;

export const Form: StoryObj<typeof meta> = {};
