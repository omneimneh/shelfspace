import {
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  memo,
  useRef,
} from 'react';
import { type Range, type RangePart, shiftRange, stepForKey } from './range.ts';
import { useRangeMotion } from './use-range-motion.ts';

export type { Range } from './range.ts';

export type RangeDialProps = {
  /** Names for the whole range and for each end, for screen readers. */
  labels: Record<RangePart, string>;
  /** The lowest and highest number on the strip. */
  limits: Range;
  value: Range;
  /** Called when the range comes to rest, not for every step on the way. */
  onChange: (value: Range) => void;
  /** A short line below the numbers. It also changes on the way. */
  describe: (value: Range) => string;
  /** How much there is at each number. It shows as bars on the strip. */
  amounts: ReadonlyMap<number, number>;
};

/** A strip of numbers with a lit window that people can throw and stretch. */
export function RangeDial({
  labels,
  limits,
  value,
  onChange,
  describe,
  amounts,
}: RangeDialProps) {
  const strip = useRef<HTMLDivElement>(null);
  const { shown, grab } = useRangeMotion({ strip, limits, value, onChange });
  const [min, max] = limits;
  const count = max - min + 1;
  const whole: Range = [Math.round(shown[0]), Math.round(shown[1])];

  const onKeyDown = (part: RangePart) => (event: KeyboardEvent) => {
    const step = stepForKey(event.key);
    if (step === undefined) return;
    event.preventDefault();
    onChange(shiftRange(value, part, step, limits));
  };

  const onStripClick = (event: MouseEvent<HTMLElement>) => {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const pressed = min + ((event.clientX - left) / width) * count;
    const center = (value[0] + value[1] + 1) / 2;
    onChange(shiftRange(value, 'both', Math.round(pressed - center), limits));
  };

  const slider = (part: RangePart) => ({
    role: 'slider',
    tabIndex: 0,
    'aria-label': labels[part],
    'aria-valuemin': part === 'end' ? value[0] : min,
    'aria-valuemax':
      part === 'start'
        ? value[1]
        : part === 'both'
          ? max - value[1] + value[0]
          : max,
    'aria-valuenow': part === 'end' ? value[1] : value[0],
    'aria-valuetext':
      part === 'both'
        ? `${value[0]} to ${value[1]}, ${describe(value)}`
        : undefined,
    onKeyDown: onKeyDown(part),
    onPointerDown: grab(part),
    onClick: (event: MouseEvent) => event.stopPropagation(),
  });

  return (
    <div className="text-center select-none">
      <p
        aria-hidden="true"
        className="title text-[clamp(56px,19vw,176px)] leading-[0.82] whitespace-nowrap text-accent tabular-nums [text-shadow:0_0_70px_rgb(255_178_62/0.45)]"
      >
        {whole[0] === whole[1] ? whole[0] : `${whole[0]}–${whole[1]}`}
      </p>
      <p aria-hidden="true" className="mt-4 text-lg font-semibold">
        {describe(whole)}
      </p>
      <div className="mt-5 bg-black px-9">
        {/* biome-ignore lint/a11y/useKeyWithClickEvents lint/a11y/noStaticElementInteractions: the sliders inside take the keys. */}
        <div
          ref={strip}
          onClick={onStripClick}
          className="relative h-32 cursor-pointer"
        >
          <Bars limits={limits} amounts={amounts} />
          <div
            style={
              {
                left: `${((shown[0] - min) / count) * 100}%`,
                width: `${((shown[1] - shown[0] + 1) / count) * 100}%`,
              } satisfies CSSProperties
            }
            className="absolute top-0 bottom-8"
          >
            <div
              {...slider('both')}
              className="absolute inset-0 cursor-grab touch-pan-y bg-accent/25 shadow-[0_0_44px_2px_rgb(255_178_62/0.35)] transition-colors hover:bg-accent/35 data-dragging:cursor-grabbing"
            />
            <Handle {...slider('start')} side="right-full" />
            <Handle {...slider('end')} side="left-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

/** It sits outside the window, so a short range leaves room to grab. */
function Handle({
  side,
  ...slider
}: { side: string } & React.ComponentProps<'div'>) {
  return (
    <div
      {...slider}
      className={`absolute inset-y-0 z-10 flex w-8 cursor-ew-resize touch-pan-y items-center justify-center gap-1 bg-accent transition-colors hover:bg-foreground data-dragging:bg-foreground ${side}`}
    >
      <span className="h-6 w-0.5 bg-background" />
      <span className="h-6 w-0.5 bg-background" />
    </div>
  );
}

const Bars = memo(function Bars({
  limits: [min, max],
  amounts,
}: Pick<RangeDialProps, 'limits' | 'amounts'>) {
  const count = max - min + 1;
  const most = Math.max(1, ...amounts.values());
  return (
    <div aria-hidden="true" className="flex h-full pb-8">
      {Array.from({ length: count }, (_, index) => {
        const number = min + index;
        const amount = amounts.get(number) ?? 0;
        return (
          <span key={number} className="relative flex flex-1 items-end">
            <span
              style={
                amount ? { height: `${20 + (amount / most) * 60}%` } : undefined
              }
              className={`w-full border-x border-black ${amount ? 'bg-foreground' : 'h-1.5 bg-line'}`}
            />
            {number % 10 === 0 ? (
              <span
                className={`absolute top-full left-1/2 -translate-x-1/2 pt-1.5 text-[15px] font-semibold text-muted ${number % 20 === 0 ? '' : 'max-md:hidden'}`}
              >
                {number}
              </span>
            ) : null}
          </span>
        );
      })}
    </div>
  );
});
