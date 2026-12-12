import { ToggleGroup } from '@ark-ui/react/toggle-group';
import { useRef } from 'react';
import { Check, Plus } from '../../foundations/icons.ts';
import { useDragScroll } from '../../gestures/use-drag-scroll.ts';
import { useReveal } from '../../gestures/use-reveal.ts';

const variants = {
  chip: {
    list: 'max-md:no-scrollbar max-w-full gap-2 max-md:overflow-x-auto max-md:p-1.5 max-md:-m-1.5 md:flex-wrap',
    item: 'min-h-11 shrink-0 rounded-control border-2 border-edge px-4 font-semibold hovered:border-foreground data-[state=on]:border-foreground data-[state=on]:bg-foreground data-[state=on]:text-background',
  },
  /** A ticket with a stub, for options that have a detail. */
  ticket: {
    list: 'no-scrollbar max-w-full gap-3 overflow-x-auto p-1.5 -m-1.5',
    item: 'group/ticket relative isolate flex min-h-16 shrink-0 items-stretch text-left before:absolute before:inset-0 before:-z-10 before:bg-control before:mask-[radial-gradient(circle_9px_at_calc(100%_-_52px)_0,transparent_97%,#000),radial-gradient(circle_9px_at_calc(100%_-_52px)_100%,transparent_97%,#000)] before:mask-intersect before:transition-colors hovered:before:bg-line data-[state=on]:text-background data-[state=on]:before:bg-foreground',
  },
};

/** Plain text, or text with more to show on a ticket. */
export type Choice = string | { value: string; detail?: string };

export type ChoiceGroupProps = {
  label: string;
  options: Choice[];
  value: string[];
  onChange: (value: string[]) => void;
  /** Lets people pick several options, or none. */
  multiple?: boolean;
  variant?: keyof typeof variants;
};

export function ChoiceGroup({
  label,
  options,
  value,
  onChange,
  multiple = false,
  variant = 'chip',
}: ChoiceGroupProps) {
  const choices = options.map((option) =>
    typeof option === 'string' ? { value: option } : option,
  );
  const row = useRef<HTMLDivElement>(null);
  const dragScroll = useDragScroll();
  useReveal(
    row,
    multiple ? -1 : choices.findIndex((choice) => choice.value === value[0]),
  );

  return (
    <ToggleGroup.Root
      ref={row}
      {...dragScroll}
      aria-label={label}
      multiple={multiple}
      deselectable={multiple}
      value={value}
      onValueChange={(details) => onChange(details.value)}
      className={`flex select-none ${variants[variant].list}`}
    >
      {choices.map((choice) => (
        <ToggleGroup.Item
          key={choice.value}
          value={choice.value}
          className={`transition-colors ${variants[variant].item}`}
        >
          {variant === 'ticket' ? <Ticket {...choice} /> : choice.value}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  );
}

function Ticket({ value, detail }: Exclude<Choice, string>) {
  return (
    <>
      <span className="self-center py-2.5 pr-4 pl-5">
        <span className="block text-[17px] leading-tight font-extrabold">
          {value}
        </span>
        <span className="block text-[15px] leading-tight text-muted group-data-[state=on]/ticket:text-background/75">
          {detail}
        </span>
      </span>
      <span className="flex w-13 items-center justify-center border-l-2 border-dashed border-edge">
        <Plus
          aria-hidden="true"
          className="size-5 group-data-[state=on]/ticket:hidden"
        />
        <Check
          aria-hidden="true"
          strokeWidth={3}
          className="hidden size-5 group-data-[state=on]/ticket:block"
        />
      </span>
    </>
  );
}
