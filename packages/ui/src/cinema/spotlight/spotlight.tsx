import type { CSSProperties, ReactNode } from 'react';
import { QuietFilm } from '../film-backdrop/quiet-film.tsx';

export type SpotlightProps = {
  label: string;
  image: { src: string; width: number; height: number };
  /** A color from the image. It lights up the space behind it. */
  glow: string;
  /** A quiet line below the image, such as a credit. */
  note?: ReactNode;
  children: ReactNode;
};

/** One cover in its own light, for items without a wide picture. */
export function Spotlight({
  label,
  image,
  glow,
  note,
  children,
}: SpotlightProps) {
  return (
    <section
      aria-label={label}
      style={{ '--glow': glow } as CSSProperties}
      className="relative isolate"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-radial-[70%_90%_at_50%_30%] from-(--glow)/45 to-transparent mask-[linear-gradient(#000_55%,transparent)] md:bg-radial-[55%_95%_at_76%_45%]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 mask-[linear-gradient(transparent_4%,#000_26%,#000_60%,transparent_96%)]"
      >
        <QuietFilm />
      </div>
      <div className="grid items-end gap-x-[6vw] gap-y-8 gutter pt-24 pb-8 md:min-h-[clamp(560px,78svh,820px)] md:grid-cols-[1fr_auto]">
        <figure className="w-fit md:order-last">
          <div className="border-b-4 border-accent px-4">
            <img
              {...image}
              alt=""
              fetchPriority="high"
              className="h-auto max-h-[46svh] w-auto max-w-full shadow-[0_0_90px_8px_var(--glow)] md:max-h-[58svh] md:max-w-[34vw]"
            />
          </div>
          {note ? (
            <figcaption className="px-4 pt-2 text-[15px] text-muted">
              {note}
            </figcaption>
          ) : null}
        </figure>
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  );
}
