import { type ReactNode, useEffect, useRef } from 'react';
import { type Film, playFilm } from './play-film.ts';
import { strips } from './ribbon.ts';

const film: Film = { strips, hasBeam: true };

/** Strips of film that drift through a projector beam, behind a page. */
export function FilmBackdrop({ children }: { children: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (canvas.current) return playFilm(canvas.current, film);
  }, []);
  return (
    <div className="relative isolate overflow-hidden">
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <canvas
          ref={canvas}
          className="size-full transition-opacity duration-1000 starting:opacity-0"
        />
        {/* Keeps the film dim behind the top bar and the lower text. */}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(10_9_8/.94)_44px,rgb(10_9_8/.8)_76px,transparent_190px),linear-gradient(0deg,rgb(10_9_8/.96)_8%,rgb(10_9_8/.86)_36%,transparent_54%)]" />
      </div>
      {children}
    </div>
  );
}
