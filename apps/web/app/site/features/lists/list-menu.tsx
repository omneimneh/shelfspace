import { Button } from '@shelfspace/ui/button';
import { Plus } from '@shelfspace/ui/icons';
import { useState } from 'react';
import { Link } from 'react-router';
import { ListNameDialog } from './list-name-dialog.tsx';

export type ListMenuItem = {
  name: string;
  count: number;
  to: string;
};

export type ListMenuProps = {
  items: ListMenuItem[];
  /** The address of the open list. */
  current: string;
};

/** Every list of the member: a row on phones, and a column on wide screens. */
export function ListMenu({ items, current }: ListMenuProps) {
  const [isNaming, setIsNaming] = useState(false);
  return (
    <nav aria-label="Lists">
      <ul className="-mx-4 no-scrollbar flex gap-2 overflow-x-auto px-4 py-1 lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:p-0">
        {items.map(({ name, count, to }) => (
          <li key={to} className="max-w-64 shrink-0 lg:max-w-none">
            <Link
              to={to}
              aria-current={to === current ? 'page' : undefined}
              className="flex min-h-12 items-center justify-between gap-4 rounded-control bg-control px-4 text-[17px] font-semibold no-underline transition-colors hover:text-accent aria-[current=page]:bg-foreground aria-[current=page]:text-background lg:rounded-none lg:border-l-4 lg:border-line lg:bg-transparent lg:aria-[current=page]:border-accent lg:aria-[current=page]:bg-panel lg:aria-[current=page]:text-foreground"
            >
              <span className="truncate">{name}</span>
              <span className="font-normal opacity-75">{count}</span>
            </Link>
          </li>
        ))}
        <li className="shrink-0 lg:mt-3">
          <Button
            variant="quiet"
            size="small"
            onClick={() => setIsNaming(true)}
            className="min-h-12 text-accent"
          >
            <Plus aria-hidden="true" />
            New list
          </Button>
        </li>
      </ul>
      <ListNameDialog open={isNaming} onClose={() => setIsNaming(false)} />
    </nav>
  );
}
