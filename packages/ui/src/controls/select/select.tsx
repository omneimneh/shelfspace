import { Portal } from '@ark-ui/react/portal';
import {
  Select as ArkSelect,
  createListCollection,
} from '@ark-ui/react/select';
import { useMemo } from 'react';
import { Check, ChevronDown } from '../../foundations/icons.ts';

const variants = {
  field: {
    root: 'inline-flex items-center gap-2.5',
    label: '',
    trigger:
      'inline-flex h-11 items-center gap-2 rounded-control bg-control pr-3 pl-4 font-semibold transition-colors hover:bg-line data-[state=open]:bg-line',
    value: '',
    indicator: 'size-4.5',
  },
  /** Fits between the text fields of a form, with its label above. */
  form: {
    root: 'block',
    label: 'mb-2 block font-semibold',
    trigger:
      'flex h-13 w-full items-center justify-between gap-2 rounded-control border-2 border-edge bg-control px-4 text-[17px]',
    value: 'truncate',
    indicator: 'size-5',
  },
  /** Sits inside a sentence and takes its type. The label is hidden. */
  inline: {
    root: 'inline',
    label: 'sr-only',
    trigger:
      'max-w-full text-left text-accent [font:inherit] [letter-spacing:inherit] [text-transform:inherit] transition-colors hover:text-foreground data-[state=open]:text-foreground',
    value: 'underline decoration-[0.06em] underline-offset-[0.13em]',
    indicator: 'ml-[0.1em] inline-block size-[0.5em] align-[0.08em]',
  },
};

export type SelectProps = {
  label: string;
  /** Every option needs a value that is not empty. */
  options: { value: string; text: string }[];
  value?: string | undefined;
  defaultValue?: string | undefined;
  onChange?: (value: string) => void;
  /** Sends the value with a form. */
  name?: string;
  /** Shown until someone picks an option. */
  placeholder?: string;
  disabled?: boolean;
  variant?: keyof typeof variants;
};

/** Picks one option from a short list. */
export function Select({
  label,
  options,
  value,
  defaultValue,
  onChange,
  name,
  placeholder,
  disabled = false,
  variant = 'field',
}: SelectProps) {
  const style = variants[variant];
  const collection = useMemo(
    () =>
      createListCollection({
        items: options,
        itemToString: (option) => option.text,
      }),
    [options],
  );
  return (
    <ArkSelect.Root
      collection={collection}
      name={name}
      disabled={disabled}
      value={value === undefined ? undefined : [value]}
      defaultValue={defaultValue === undefined ? undefined : [defaultValue]}
      onValueChange={({ value: [picked] }) => {
        if (picked !== undefined) onChange?.(picked);
      }}
      positioning={{
        placement: 'bottom-start',
        gutter: 8,
        overflowPadding: 12,
      }}
      lazyMount
      unmountOnExit
      asChild
    >
      {/* Spans, because a paragraph cannot hold a div. */}
      <span className={`relative ${style.root}`}>
        <ArkSelect.Label className={style.label}>{label}</ArkSelect.Label>
        <ArkSelect.Control asChild>
          <span>
            <ArkSelect.Trigger
              className={`cursor-pointer disabled:cursor-default disabled:opacity-50 ${style.trigger}`}
            >
              <ArkSelect.ValueText
                className={style.value}
                placeholder={placeholder}
              />
              <ArkSelect.Indicator asChild>
                <ChevronDown
                  className={`shrink-0 transition-transform duration-200 data-[state=open]:rotate-180 ${style.indicator}`}
                />
              </ArkSelect.Indicator>
            </ArkSelect.Trigger>
          </span>
        </ArkSelect.Control>
        <ArkSelect.HiddenSelect />
        <Portal>
          <ArkSelect.Positioner>
            <ArkSelect.Content className="z-50 max-h-[min(24rem,var(--available-height))] min-w-[max(12rem,var(--reference-width))] overflow-y-auto overscroll-contain rounded-md border border-t-4 border-line border-t-accent bg-panel p-1.5 shadow-2xl shadow-black transition duration-200 outline-none starting:-translate-y-2 starting:opacity-0">
              {options.map((option) => (
                <ArkSelect.Item
                  key={option.value}
                  item={option}
                  className="flex min-h-11 cursor-pointer items-center justify-between gap-6 rounded-control px-3 text-[17px] select-none data-highlighted:bg-control data-[state=checked]:font-bold data-[state=checked]:text-accent"
                >
                  <ArkSelect.ItemText className="first-letter:uppercase">
                    {option.text}
                  </ArkSelect.ItemText>
                  <ArkSelect.ItemIndicator>
                    <Check aria-hidden="true" className="size-4.5" />
                  </ArkSelect.ItemIndicator>
                </ArkSelect.Item>
              ))}
            </ArkSelect.Content>
          </ArkSelect.Positioner>
        </Portal>
      </span>
    </ArkSelect.Root>
  );
}
