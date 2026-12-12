import {
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useSwipe } from '../../gestures/use-swipe.ts';
import { type Dust, startDust } from '../dust/dust.ts';

export type SceneFrame = {
  src: string;
  /** The part that must stay visible, as a CSS `object-position`. */
  focus: string;
  focusSmall: string;
};

export type SceneProps = {
  label: string;
  frames: SceneFrame[];
  active: number;
  /** Called when someone swipes or drags to another frame. */
  onChange?: (index: number) => void;
  /** `screen` covers the whole screen. `part` shows that more follows. */
  height?: keyof typeof heights;
  children: ReactNode;
};

const heights = {
  screen: 'min-h-svh',
  part: 'min-h-[clamp(560px,78svh,820px)]',
};

const shade =
  'bg-[linear-gradient(0deg,var(--color-background)_38%,rgb(10_9_8/0.5)_54%,transparent_74%,rgb(10_9_8/0.8)_100%)] md:bg-[linear-gradient(90deg,rgb(10_9_8/0.9)_0%,rgb(10_9_8/0.62)_34%,transparent_68%),linear-gradient(0deg,var(--color-background)_0%,rgb(10_9_8/0.72)_22%,transparent_52%),linear-gradient(180deg,rgb(10_9_8/0.75)_0%,transparent_20%)]';

const beam =
  'mix-blend-screen bg-[conic-gradient(from_232deg_at_106%_-22%,transparent_0deg,rgb(255_214_150/0.2)_9deg,rgb(255_214_150/0.07)_24deg,transparent_33deg)] mask-[linear-gradient(270deg,#000_30%,transparent_85%),linear-gradient(#000_60%,transparent)] mask-intersect';

/** A wide film frame in a projector beam, with drifting dust. */
export function Scene({
  label,
  frames,
  active,
  onChange,
  height = 'screen',
  children,
}: SceneProps) {
  const plate = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const dust = useRef<Dust>(null);
  const tilt = useRef(0);
  // Frames load only when someone picks them, so the first paint stays light.
  const [opened, setOpened] = useState([active]);
  if (!opened.includes(active)) setOpened([...opened, active]);

  useEffect(() => {
    if (!canvas.current) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let shift = 0;
    const running = startDust(canvas.current, (seconds) => {
      shift += (tilt.current - shift) * Math.min(1, seconds * 4);
      if (plate.current) {
        plate.current.style.transform = `translate3d(${shift * -14}px, ${scrollY * 0.22}px, 0)`;
      }
    });
    dust.current = running;
    return running.stop;
  }, []);

  const swipe = useSwipe((direction) =>
    onChange?.((active + direction + frames.length) % frames.length),
  );

  const look = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType === 'touch') return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - box.left;
    dust.current?.push(x, event.clientY - box.top);
    tilt.current = (x / box.width - 0.5) * 2;
  };

  return (
    <section
      aria-label={label}
      onPointerMove={look}
      {...swipe}
      className={`relative flex touch-pan-y touch-pinch-zoom flex-col justify-end overflow-hidden select-none ${heights[height]}`}
    >
      <div
        ref={plate}
        aria-hidden="true"
        className="absolute -inset-x-6 -top-6 bottom-0 will-change-transform"
      >
        {opened.map((index) => {
          const frame = frames[index];
          if (!frame) return null;
          return (
            <img
              key={frame.src}
              src={frame.src}
              alt=""
              fetchPriority={index === opened[0] ? 'high' : 'auto'}
              style={
                {
                  '--focus': frame.focus,
                  '--focus-small': frame.focusSmall,
                } as CSSProperties
              }
              className={`absolute inset-0 h-[62%] w-full object-cover object-(--focus-small) transition-[opacity,scale] duration-[900ms,6000ms] ease-out md:h-full md:object-(--focus) starting:opacity-0 ${index === active ? '' : 'scale-107 opacity-0'}`}
            />
          );
        })}
      </div>
      <div aria-hidden="true" className={`absolute -inset-px ${shade}`} />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 ${beam}`}
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <canvas ref={canvas} className="size-full" />
      </div>
      <div className="relative">{children}</div>
    </section>
  );
}
