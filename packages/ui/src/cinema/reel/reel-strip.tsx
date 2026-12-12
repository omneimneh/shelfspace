import { Slider } from '@ark-ui/react/slider';

export type ReelStripProps = {
  label: string;
  items: { key: string; title: string; glow: string }[];
  active: number;
  onChange: (index: number) => void;
};

/** One bar for each card, in its own color. People can drag along it. */
export function ReelStrip({ label, items, active, onChange }: ReelStripProps) {
  return (
    <Slider.Root
      aria-label={[label]}
      min={0}
      max={items.length - 1}
      value={[active]}
      onValueChange={({ value: [index] }) => {
        if (index !== undefined) onChange(index);
      }}
      getAriaValueText={({ value }) => items[value]?.title ?? ''}
      className="min-w-0 flex-1"
    >
      <Slider.Control className="h-12 cursor-ew-resize touch-pan-y">
        <Slider.Track className="flex size-full items-end">
          {items.map(({ key, glow }, index) => (
            <span
              key={key}
              style={{ backgroundColor: glow }}
              className={`h-full flex-1 origin-bottom border-x border-background transition-transform duration-300 ${index === active ? '' : 'scale-y-45'}`}
            />
          ))}
        </Slider.Track>
        <Slider.Thumb
          index={0}
          style={{ width: `${100 / items.length}%` }}
          className="h-full"
        >
          <Slider.HiddenInput />
        </Slider.Thumb>
      </Slider.Control>
    </Slider.Root>
  );
}
