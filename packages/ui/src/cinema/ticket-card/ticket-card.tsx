import { ark } from '@ark-ui/react/factory';
import type { CSSProperties, ReactElement, ReactNode } from 'react';

export type TicketCardProps = {
  /** A link to the item, with its title. The whole ticket opens it. */
  link: ReactElement;
  image: { src: string; width: number; height: number };
  /** A color from the image. It lights the ticket. */
  glow: string;
  details: ReactNode;
  /** The main thing to do with the item. */
  action?: ReactNode;
  /** One small button on the stub, such as to remove the item. */
  stub: ReactNode;
  /** Turns the light down, such as for an item that is leaving. */
  isDim?: boolean;
};

/** A wide ticket for one item that someone keeps. Put it in a list. */
export function TicketCard({
  link,
  image,
  glow,
  details,
  action,
  stub,
  isDim = false,
}: TicketCardProps) {
  return (
    <div
      style={{ '--glow': glow } as CSSProperties}
      className={`group/ticket relative isolate flex h-full min-h-48 transition-opacity before:absolute before:inset-0 before:-z-10 before:bg-[linear-gradient(100deg,color-mix(in_oklab,var(--glow)_42%,var(--color-panel)),var(--color-panel)_70%)] before:mask-[radial-gradient(circle_9px_at_calc(100%_-_64px)_0,transparent_97%,#000),radial-gradient(circle_9px_at_calc(100%_-_64px)_100%,transparent_97%,#000)] before:mask-intersect ${isDim ? 'opacity-40' : ''}`}
    >
      <div className="relative w-24 shrink-0 overflow-hidden border-b-4 border-accent sm:w-32">
        <img
          {...image}
          alt=""
          loading="lazy"
          className="absolute inset-0 size-full object-cover transition-transform duration-300 group-hover/ticket:scale-104"
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-4 p-4 sm:px-5">
        <div>
          <ark.span
            asChild
            className="title text-[clamp(24px,2.2vw,32px)] leading-[1.06] wrap-anywhere no-underline after:absolute after:inset-y-0 after:right-16 after:left-0 hover:text-accent"
          >
            {link}
          </ark.span>
          <div className="mt-1.5 text-muted">{details}</div>
        </div>
        {/* Above the link, which covers the whole ticket. */}
        {action ? <div className="relative w-fit">{action}</div> : null}
      </div>
      <div className="relative flex w-16 shrink-0 items-center justify-center border-l-2 border-dashed border-foreground/25">
        {stub}
      </div>
    </div>
  );
}
