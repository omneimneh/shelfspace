import { ark } from '@ark-ui/react/factory';
import { type CSSProperties, type ReactNode, useRef } from 'react';
import { useOverflow } from './use-overflow.ts';
import { scrollBehavior } from '../../gestures/scroll-behavior.ts';
import { useDragScroll } from '../../gestures/use-drag-scroll.ts';
import { IconButton } from '../../controls/button/button.tsx';
import { ChevronLeft, ChevronRight } from '../../foundations/icons.ts';

export type ShelfProps = {
  title: string;
  /** Controls next to the title, such as filters. */
  controls?: ReactNode;
  /** Shown instead of the shelf when there are no children. */
  empty?: string;
  /** Scrolls back to the start when it changes, such as for a new filter. */
  listKey?: string;
  children: ReactNode[];
};

/** A row of covers that people can swipe, drag, or scroll sideways. */
export function Shelf({
  title,
  controls,
  empty,
  listKey = '',
  children,
}: ShelfProps) {
  const row = useRef<HTMLUListElement>(null);
  const { atStart, atEnd } = useOverflow(row, `${listKey}:${children.length}`);

  const dragScroll = useDragScroll();
  const fits = atStart && atEnd;

  const slide = (direction: number) =>
    row.current?.scrollBy({
      left: direction * row.current.clientWidth * 0.8,
      behavior: scrollBehavior(),
    });

  return (
    <section aria-label={title} className="overflow-x-clip pt-10 md:pt-14">
      <div className="flex flex-wrap items-center gap-x-7 gap-y-3.5 gutter">
        <h2 className="text-[26px] leading-tight font-extrabold tracking-tight md:text-[28px]">
          {title}
        </h2>
        {controls}
        {fits ? null : (
          <div className="ml-auto hidden gap-1.5 md:flex">
            <IconButton
              label={`Scroll ${title} back`}
              disabled={atStart}
              onClick={() => slide(-1)}
            >
              <ChevronLeft aria-hidden="true" />
            </IconButton>
            <IconButton
              label={`Scroll ${title} forward`}
              disabled={atEnd}
              onClick={() => slide(1)}
            >
              <ChevronRight aria-hidden="true" />
            </IconButton>
          </div>
        )}
      </div>
      {children.length === 0 ? (
        <p className="gutter py-12 text-lg">{empty}</p>
      ) : (
        <ul
          key={listKey}
          ref={row}
          {...dragScroll}
          className={`${fits ? '' : 'cursor-grab'} no-scrollbar grid snap-x scroll-px-[max(1rem,3vw)] auto-cols-[clamp(148px,15.6vw,220px)] grid-flow-col grid-rows-[1fr_auto] overflow-x-auto gutter pt-10 pb-4 transition-opacity duration-500 select-none md:pt-12 starting:opacity-0`}
        >
          {children}
        </ul>
      )}
    </section>
  );
}

export type ShelfItemProps = {
  /** The main link, with the item's title as its text. */
  link: ReactNode;
  details: ReactNode;
  /** Leave it out when there is none yet. An empty frame takes its place. */
  image?: { src: string; width: number; height: number } | undefined;
  /** Turns the light down, for an item that is not ready to show. */
  isDim?: boolean;
  /** A color from the image. It lights up behind it on hover. */
  glow: string;
  /** A quiet line below the details, such as an image credit. */
  note?: ReactNode;
};

/** One item that stands on the shelf edge. Its image is never cropped. */
export function ShelfItem({
  link,
  details,
  image,
  isDim = false,
  glow,
  note,
}: ShelfItemProps) {
  return (
    <li
      style={{ '--glow': glow } as CSSProperties}
      className="group relative row-span-2 grid snap-start grid-cols-1 grid-rows-subgrid"
    >
      <div className="flex items-end px-2">
        {image ? (
          <img
            {...image}
            alt=""
            loading="lazy"
            decoding="async"
            draggable={false}
            className={`${isDim ? 'brightness-50 group-hovered:brightness-100' : ''} h-auto w-full transition duration-300 ease-spring group-has-focus-visible:-translate-y-3 group-hovered:-translate-y-3 group-hovered:shadow-[0_0_60px_6px_var(--glow)]`}
          />
        ) : (
          <span className="aspect-2/3 w-full border-2 border-dashed border-edge" />
        )}
      </div>
      <div className="border-t-4 border-accent bg-linear-to-b from-accent/25 to-transparent to-80% px-2 pt-3 pb-2 text-[15px] leading-snug">
        <ark.span
          asChild
          className="block truncate text-base leading-tight font-semibold no-underline group-hovered:text-accent after:absolute after:inset-0"
        >
          {link}
        </ark.span>
        <p className="mt-0.5 flex gap-3 text-muted">{details}</p>
        {note ? (
          <div className="relative z-10 mt-1 text-muted">{note}</div>
        ) : null}
      </div>
    </li>
  );
}
