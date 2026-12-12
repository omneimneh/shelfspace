import { Button } from '@shelfspace/ui/button';
import { FilmStrip } from '@shelfspace/ui/film-strip';
import { Play } from '@shelfspace/ui/icons';
import { Scene } from '@shelfspace/ui/scene';
import { useState } from 'react';
import { Link } from 'react-router';
import { paths } from '../../paths.ts';
import { formatRuntime } from '../catalog/runtime.ts';
import { ListButtons } from '../lists/list-buttons.tsx';
import type { ListedMovies } from '../lists/list-name.ts';
import { TrailerDialog } from '../trailers/trailer-dialog.tsx';
import type { HeroMovie } from './home-data.server.ts';

export function FeaturedMovies({
  movies,
  listed,
}: {
  movies: HeroMovie[];
  listed: ListedMovies;
}) {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const movie = movies[active];
  if (!movie) return null;

  return (
    <div className="-mt-16">
      <Scene
        label="Featured movies"
        frames={movies.map(({ scene }) => scene)}
        active={active}
        onChange={setActive}
      >
        <div className="flex flex-col justify-between gap-8 gutter pt-40 pb-8 md:pt-32 lg:flex-row lg:items-end lg:gap-12">
          <div aria-live="polite" className="max-w-3xl lg:pb-[16svh]">
            <p className="mb-3.5 max-w-[30em] text-lg leading-snug font-semibold md:text-[21px]">
              {movie.hook}
            </p>
            <h1 className="title text-[clamp(56px,9.4vw,148px)]">
              {movie.title}
            </h1>
            <p className="mt-4 flex flex-wrap gap-x-4 condensed text-lg md:text-[21px]">
              {movie.cast.map((actor) => (
                <span key={actor}>{actor}</span>
              ))}
            </p>
            <p className="mt-1 condensed text-lg md:text-[21px]">
              <span className="mr-2 text-[15px]">directed by</span>
              {movie.directors.join(', ')}
            </p>
            <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 font-semibold">
              <span>{movie.year}</span>
              {movie.minutes ? (
                <span>{formatRuntime(movie.minutes)}</span>
              ) : null}
              <span>{movie.genre}</span>
              {movie.scores ? (
                <span className="text-accent">
                  Rotten Tomatoes {movie.scores.rottenTomatoes}%
                </span>
              ) : null}
              {movie.scores?.metacritic ? (
                <span className="text-accent">
                  Metacritic {movie.scores.metacritic}
                </span>
              ) : null}
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              {movie.trailerId ? (
                <Button onClick={() => setPlaying(true)}>
                  <Play aria-hidden="true" fill="currentColor" />
                  Play trailer
                </Button>
              ) : null}
              <Button asChild variant="secondary">
                <Link to={paths.movie(movie.slug)}>More about it</Link>
              </Button>
              <ListButtons
                slug={movie.slug}
                listed={listed}
                lists={['WATCHLIST']}
              />
            </div>
          </div>
          <FilmStrip
            label="Choose a featured movie"
            frames={movies.map(({ title, scene }) => ({
              title,
              src: scene.thumbnail,
              focus: scene.focus,
            }))}
            active={active}
            onChange={setActive}
          />
        </div>
      </Scene>
      {movie.trailerId ? (
        <TrailerDialog
          title={movie.title}
          trailerId={movie.trailerId}
          open={playing}
          onClose={() => setPlaying(false)}
        />
      ) : null}
    </div>
  );
}
