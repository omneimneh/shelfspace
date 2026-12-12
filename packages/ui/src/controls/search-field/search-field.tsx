import type { ComponentProps } from 'react';
import { Search } from '../../foundations/icons.ts';

export type SearchFieldProps = Omit<ComponentProps<'input'>, 'type'> & {
  label: string;
};

export function SearchField({ label, ...props }: SearchFieldProps) {
  return (
    <label className="flex h-11 items-center gap-2.5 rounded-control bg-control/90 px-3.5 focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-accent">
      <Search aria-hidden="true" className="size-5 shrink-0" />
      <span className="sr-only">{label}</span>
      <input
        type="search"
        placeholder={label}
        className="h-full w-full min-w-0 bg-transparent outline-none placeholder:text-muted"
        {...props}
      />
    </label>
  );
}
