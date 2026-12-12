import { Menu } from '@ark-ui/react/menu';
import { Portal } from '@ark-ui/react/portal';
import type { ReactElement } from 'react';
import { ChevronDown } from '../../foundations/icons.ts';

export type DropdownMenuItem =
  { text: string; link: ReactElement } | { text: string; onSelect: () => void };

export type DropdownMenuProps = {
  /** The text on the button. */
  label: string;
  /** Replaces the text on phones, where a long one does not fit. */
  icon?: ReactElement;
  items: DropdownMenuItem[];
  className?: string;
};

const itemStyle =
  'flex min-h-11 w-full cursor-pointer items-center rounded-control px-3 text-[17px] no-underline select-none data-highlighted:bg-control';

export function DropdownMenu({
  label,
  icon,
  items,
  className,
}: DropdownMenuProps) {
  return (
    <Menu.Root
      positioning={{ placement: 'bottom-end', gutter: 8, overflowPadding: 12 }}
      lazyMount
      unmountOnExit
    >
      <Menu.Trigger className={`gap-2 ${className ?? ''}`}>
        {icon ? <span className="md:hidden">{icon}</span> : null}
        <span className={`max-w-40 truncate ${icon ? 'max-md:sr-only' : ''}`}>
          {label}
        </span>
        <ChevronDown aria-hidden="true" className="size-4.5 shrink-0" />
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner>
          <Menu.Content className="z-50 min-w-48 rounded-md border border-t-4 border-line border-t-accent bg-panel p-1.5 shadow-2xl shadow-black transition duration-200 outline-none starting:-translate-y-2 starting:opacity-0">
            {items.map((item) =>
              'link' in item ? (
                <Menu.Item
                  key={item.text}
                  value={item.text}
                  className={itemStyle}
                  asChild
                >
                  {item.link}
                </Menu.Item>
              ) : (
                <Menu.Item
                  key={item.text}
                  value={item.text}
                  className={itemStyle}
                  onSelect={item.onSelect}
                >
                  {item.text}
                </Menu.Item>
              ),
            )}
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}
