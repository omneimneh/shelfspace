import { useRef } from 'react';
import { useDragScroll } from '../../gestures/use-drag-scroll.ts';
import { useReveal } from '../../gestures/use-reveal.ts';

const holes =
  'my-1.5 h-2 bg-[repeating-linear-gradient(90deg,transparent_0_7px,var(--color-foreground)_7px_19px,transparent_19px_26px)] opacity-80';

export type FilmStripProps = {
  label: string;
  frames: { title: string; src: string; focus: string }[];
  active: number;
  onChange: (index: number) => void;
};

/** Picks one of a few film frames. */
export function FilmStrip({ label, frames, active, onChange }: FilmStripProps) {
  const row = useRef<HTMLDivElement>(null);
  const dragScroll = useDragScroll();
  useReveal(row, active);

  return (
    <fieldset className="max-w-full min-w-0 shrink-0 overflow-x-clip bg-black px-2">
      <legend className="sr-only">{label}</legend>
      <div aria-hidden="true" className={holes} />
      <div
        ref={row}
        {...dragScroll}
        className="no-scrollbar flex gap-1.5 overflow-x-auto select-none"
      >
        {frames.map((frame, index) => (
          <button
            key={frame.src}
            type="button"
            aria-label={frame.title}
            aria-pressed={index === active}
            onClick={() => onChange(index)}
            className="h-15.5 w-26 shrink-0 overflow-hidden border-3 border-black opacity-60 transition focus-visible:-outline-offset-3 aria-pressed:border-accent aria-pressed:opacity-100 hovered:opacity-100"
          >
            <img
              src={frame.src}
              alt=""
              style={{ objectPosition: frame.focus }}
              className="size-full object-cover"
            />
          </button>
        ))}
      </div>
      <div aria-hidden="true" className={holes} />
    </fieldset>
  );
}
