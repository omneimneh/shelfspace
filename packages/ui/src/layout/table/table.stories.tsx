import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Button } from '../../controls/button/button.tsx';
import { Table, type TableColumn } from './table.tsx';

type Invoice = { number: string; customer: string; sent: string };

const columns: TableColumn<Invoice>[] = [
  { header: 'Number', cell: ({ number }) => <strong>{number}</strong> },
  { header: 'Customer', cell: ({ customer }) => customer },
  { header: 'Sent', cell: ({ sent }) => sent, wideOnly: true },
  {
    header: 'Actions',
    hideHeader: true,
    alignEnd: true,
    cell: () => (
      <Button variant="secondary" size="small">
        Open
      </Button>
    ),
  },
];

const meta = {
  component: Table<Invoice>,
  args: {
    label: 'Invoices',
    columns,
    rows: [
      { number: 'A-101', customer: 'First customer', sent: 'Jan 4, 2026' },
      { number: 'A-102', customer: 'Second customer', sent: 'Jan 9, 2026' },
    ],
    rowKey: ({ number }) => number,
  },
} satisfies Meta<typeof Table<Invoice>>;

export default meta;

export const Rows: StoryObj<typeof meta> = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('table', { name: 'Invoices' })).toBeVisible();
    await expect(canvas.getAllByRole('rowheader')).toHaveLength(2);
    await expect(
      canvas.getByRole('columnheader', { name: 'Actions' }),
    ).toBeInTheDocument();
  },
};
