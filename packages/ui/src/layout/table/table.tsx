import type { ReactNode } from 'react';

export type TableColumn<Row> = {
  header: string;
  cell: (row: Row) => ReactNode;
  /** Hides the column on phones. Show its content elsewhere if it matters. */
  wideOnly?: boolean;
  /** Keeps the header for screen readers only. */
  hideHeader?: boolean;
  /** Puts short content, such as buttons, at the end of the row. */
  alignEnd?: boolean;
};

export type TableProps<Row> = {
  label: string;
  /** The first column names its row. */
  columns: TableColumn<Row>[];
  rows: Row[];
  rowKey: (row: Row) => string;
};

/**
 * Shows rows that are already sorted, filtered, and split into pages.
 * Keep those choices in the address, and let the server apply them.
 */
export function Table<Row>({ label, columns, rows, rowKey }: TableProps<Row>) {
  const styleOf = ({ wideOnly, alignEnd }: TableColumn<Row>) =>
    `${wideOnly ? 'max-md:hidden' : ''} ${alignEnd ? 'text-right' : 'text-left'}`;
  return (
    <table aria-label={label} className="w-full border-collapse">
      <thead className="text-[15px] text-muted">
        <tr className="border-b border-line">
          {columns.map((column) => (
            <th
              key={column.header}
              scope="col"
              className={`py-2 pr-4 font-semibold last:pr-0 ${styleOf(column)}`}
            >
              <span className={column.hideHeader ? 'sr-only' : ''}>
                {column.header}
              </span>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={rowKey(row)} className="border-b border-line">
            {columns.map((column, index) => {
              const Cell = index === 0 ? 'th' : 'td';
              return (
                <Cell
                  key={column.header}
                  scope={index === 0 ? 'row' : undefined}
                  className={`py-3 pr-4 font-normal last:pr-0 ${styleOf(column)}`}
                >
                  {column.cell(row)}
                </Cell>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
