import { useEffect, useRef } from 'react';
import { type Film, playFilm } from './play-film.ts';
import { quietStrip } from './ribbon.ts';

const film: Film = { strips: [quietStrip], hasBeam: false };

/** One dim strip of film that fills an empty wall. Put it in a hidden layer. */
export function QuietFilm() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (canvas.current) return playFilm(canvas.current, film);
  }, []);
  return (
    <canvas
      ref={canvas}
      className="pointer-events-none size-full opacity-55 saturate-60 transition-opacity duration-1000 starting:opacity-0"
    />
  );
}
