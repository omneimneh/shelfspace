import { Combobox, createListCollection } from '@ark-ui/react/combobox';
import { useMemo, useState } from 'react';
import { Search } from '../../foundations/icons.ts';

export type Suggestion = {
  value: string;
  title: string;
  detail: string;
  image?: { src: string; width: number; height: number } | undefined;
};

export type SuggestFieldProps = {
  label: string;
  /** Sends the words with a form when someone presses Enter. */
  name: string;
  /** The matches for the words that `onSearch` got last. */
  suggestions: Suggestion[];
  onSearch: (words: string) => void;
  onPick: (value: string) => void;
  maxLength?: number;
};

/** A search field that shows matches with a picture while people type. */
export function SuggestField({
  label,
  name,
  suggestions,
  onSearch,
  onPick,
  maxLength = 100,
}: SuggestFieldProps) {
  const [words, setWords] = useState('');
  const [isOpen, setOpen] = useState(false);
  const collection = useMemo(
    () =>
      createListCollection({
        items: suggestions,
        itemToString: ({ title }) => title,
      }),
    [suggestions],
  );
  return (
    <Combobox.Root
      collection={collection}
      open={isOpen && suggestions.length > 0}
      onOpenChange={({ open }) => setOpen(open)}
      inputValue={words}
      onInputValueChange={({ inputValue, reason }) => {
        if (reason !== 'input-change') return;
        setWords(inputValue);
        setOpen(inputValue.trim() !== '');
        onSearch(inputValue.trim());
      }}
      value={[]}
      onValueChange={({ value: [picked] }) => {
        if (picked === undefined) return;
        setWords('');
        setOpen(false);
        onPick(picked);
      }}
      // Enter searches for the typed words, unless someone chose a match.
      inputBehavior="none"
      selectionBehavior="preserve"
      allowCustomValue
      positioning={{
        placement: 'bottom-end',
        gutter: 8,
        overflowPadding: 12,
        sameWidth: false,
      }}
      lazyMount
      unmountOnExit
    >
      <Combobox.Label className="sr-only">{label}</Combobox.Label>
      <Combobox.Control className="flex h-11 items-center gap-2.5 rounded-control bg-control/90 px-3.5 focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-accent">
        <Search aria-hidden="true" className="size-5 shrink-0" />
        <Combobox.Input
          type="search"
          name={name}
          maxLength={maxLength}
          placeholder={label}
          enterKeyHint="search"
          className="h-full w-full min-w-0 bg-transparent outline-none placeholder:text-muted"
        />
      </Combobox.Control>
      <Combobox.Positioner>
        <Combobox.Content className="z-50 max-h-[min(34rem,var(--available-height))] w-[min(26rem,calc(100vw-2rem))] overflow-y-auto overscroll-contain rounded-md border border-t-4 border-line border-t-accent bg-panel p-1.5 shadow-2xl shadow-black outline-none">
          {suggestions.map((suggestion) => (
            <Combobox.Item
              key={suggestion.value}
              item={suggestion}
              className="flex min-h-18 cursor-pointer items-center gap-3.5 rounded-control p-2 select-none data-highlighted:bg-control"
            >
              <span className="flex h-16 w-11 shrink-0 items-center justify-center bg-control">
                {suggestion.image ? (
                  <img
                    {...suggestion.image}
                    alt=""
                    className="size-full object-cover"
                  />
                ) : null}
              </span>
              <span className="min-w-0">
                <Combobox.ItemText className="block truncate text-[17px] font-bold">
                  {suggestion.title}
                </Combobox.ItemText>
                <span className="block truncate text-[15px] text-muted">
                  {suggestion.detail}
                </span>
              </span>
            </Combobox.Item>
          ))}
        </Combobox.Content>
      </Combobox.Positioner>
    </Combobox.Root>
  );
}
