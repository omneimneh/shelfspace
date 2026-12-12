import {
  type CSSProperties,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { Button, IconButton } from '../../controls/button/button.tsx';
import { ChevronLeft, ChevronRight, Shuffle } from '../../foundations/icons.ts';
import { prefersReducedMotion } from '../../gestures/scroll-behavior.ts';
import { startDust } from '../dust/dust.ts';
import { fitTitle } from './fit-title.ts';
import { modulo, placeCard, wheelDistance } from './place-card.ts';
import { ReelStrip } from './reel-strip.tsx';
import { useReelMotion } from './use-reel-motion.ts';

export type ReelItem = {
  key: string;
  title: string;
  image: { src: string; width: number; height: number };
  /** A color from the image. It lights the stage behind it. */
  glow: string;
};

export type ReelProps = {
  /** Names the reel and its strip for screen readers. */
  label: string;
  /** At least two. Give the reel a new React `key` to swap them for others. */
  items: ReelItem[];
  /** The `key` of the item in front. */
  active: string;
  /** Called for each stop, not for the items that pass by. */
  onChange: (key: string) => void;
  /** Called when someone presses the cover in front. */
  onOpen: (key: string) => void;
  /** The text of the button that picks a random item. */
  spinText: string;
  /** Facts about the active item. */
  details: ReactNode;
  /** Buttons for the active item. */
  actions: ReactNode;
  /** Controls below the reel, such as its order. */
  controls?: ReactNode;
};

// React warns about layout effects on the server.
const useBrowserLayoutEffect =
  typeof document === 'undefined' ? useEffect : useLayoutEffect;

/** An endless 3D wheel of covers that people can throw. It stops on one. */
export function Reel({
  label,
  items,
  active,
  onChange,
  onOpen,
  spinText,
  details,
  actions,
  controls,
}: ReelProps) {
  const count = items.length;
  const front = Math.max(
    items.findIndex(({ key }) => key === active),
    0,
  );
  const current = items[front];
  const cards = useRef(new Map<string, HTMLElement>());
  const dust = useRef<HTMLCanvasElement>(null);

  const draw = (position: number, speed: number) => {
    items.forEach(({ key }, index) => {
      const card = cards.current.get(key);
      if (!card) return;
      const place = placeCard(wheelDistance(index, position, count), speed);
      card.style.transform = place.transform;
      card.style.zIndex = String(place.zIndex);
      card.style.visibility = place.visibility;
      card.style.setProperty('--blur', place['--blur']);
    });
  };

  const { isSpinning, goTo, jumpTo, spin, grab } = useReelMotion({
    count,
    active: front,
    onChange: (index) => {
      const item = items[index];
      if (item) onChange(item.key);
    },
    draw,
    cardWidth: () => cards.current.get(active)?.offsetWidth ?? 300,
  });

  // The motion owns the styles after the first paint, so React must not change them.
  const [firstStyles] = useState(
    () =>
      new Map<string, CSSProperties>(
        items.map(({ key }, index) => [
          key,
          placeCard(wheelDistance(index, front, count)),
        ]),
      ),
  );

  // A new order moves the cards, and the one in front stays there.
  const order = items.map(({ key }) => key).join();
  const lastOrder = useRef(order);
  useBrowserLayoutEffect(() => {
    if (lastOrder.current === order) return;
    lastOrder.current = order;
    jumpTo(front);
  });

  useEffect(() => {
    if (!dust.current || prefersReducedMotion()) return;
    return startDust(dust.current, () => {}).stop;
  }, []);

  if (!current) return null;
  const title = fitTitle(current.title);

  return (
    <section
      aria-label={label}
      className="relative isolate flex min-h-[calc(100svh-4rem)] flex-col overflow-hidden"
    >
      <div
        aria-hidden="true"
        style={{ backgroundColor: current.glow }}
        className="pointer-events-none absolute inset-0 -z-10 mask-[radial-gradient(62%_58%_at_50%_36%,#000,transparent)] opacity-60 transition-[background-color] duration-600"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <canvas ref={dust} className="size-full" />
      </div>
      <div
        aria-hidden="true"
        onPointerDown={grab}
        onClick={(event) => {
          const card = (event.target as Element).closest('[data-index]');
          if (!card) return;
          const index = Number(card.getAttribute('data-index'));
          if (index === front && !isSpinning) onOpen(active);
          else goTo(index);
        }}
        className="@container-size relative flex-[1_0_clamp(240px,44svh,520px)] cursor-grab touch-pan-y select-none perspective-[1500px]"
      >
        {items.map(({ key, image }, index) => (
          <div
            key={key}
            ref={(card) => {
              if (card) cards.current.set(key, card);
              return () => {
                cards.current.delete(key);
              };
            }}
            data-index={index}
            style={firstStyles.get(key)}
            className="absolute bottom-0 left-1/2 flex h-full w-[min(64cqh,62cqw)] items-end will-change-transform md:blur-(--blur)"
          >
            <img
              {...image}
              alt=""
              decoding="async"
              draggable={false}
              className="h-auto max-h-full w-full object-contain object-bottom"
            />
          </div>
        ))}
      </div>
      <div
        aria-live="polite"
        aria-busy={isSpinning}
        className={`gutter pt-4 transition-opacity duration-300 ${isSpinning ? 'opacity-25' : ''}`}
      >
        <h1
          style={{
            fontSize: `max(${title.size}vw, 2.75rem)`,
            fontStretch: `${title.stretch}%`,
          }}
          className="flex min-h-[max(13vw,5.5rem)] items-end title font-black"
        >
          {current.title}
        </h1>
        <div className="mt-3">{details}</div>
      </div>
      <div className="flex flex-wrap gap-2.5 gutter pt-4 pb-5">
        {actions}
        <Button variant="secondary" onClick={spin}>
          <Shuffle aria-hidden="true" />
          {spinText}
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-t-4 border-accent bg-background gutter py-3 shadow-[0_-20px_40px_-18px_rgb(255_178_62/0.4)]">
        {controls}
        <div className="flex min-w-0 flex-[1_1_380px] items-center gap-x-5">
          <ReelStrip
            label={label}
            items={items}
            active={front}
            onChange={goTo}
          />
          <div className="flex gap-1.5">
            <IconButton
              label="Previous"
              onClick={() => goTo(modulo(front - 1, count))}
            >
              <ChevronLeft aria-hidden="true" />
            </IconButton>
            <IconButton
              label="Next"
              onClick={() => goTo(modulo(front + 1, count))}
            >
              <ChevronRight aria-hidden="true" />
            </IconButton>
          </div>
        </div>
      </div>
    </section>
  );
}
