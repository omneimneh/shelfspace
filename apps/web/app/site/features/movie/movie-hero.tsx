import { Button } from '@shelfspace/ui/button';
import { Play } from '@shelfspace/ui/icons';
import { Scene } from '@shelfspace/ui/scene';
import { Spotlight } from '@shelfspace/ui/spotlight';
import { useState } from 'react';
import { Link } from 'react-router';
import { paths } from '../../paths.ts';
import { formatRuntime } from '../catalog/runtime.ts';
import { AddToLists } from '../lists/add-to-lists.tsx';
import type { ListChoice } from '../lists/custom-lists.server.ts';
import { ListButtons } from '../lists/list-buttons.tsx';
import type { ListedMovies } from '../lists/list-name.ts';
import { TrailerDialog } from '../trailers/trailer-dialog.tsx';
import type { MovieData } from './movie-data.server.ts';

type MovieHeroProps = {
  data: MovieData;
  listed: ListedMovies;
  /** The lists that the member made. */
  choices: ListChoice[];
};

/** Shows a film frame, or the poster when we have no frame. */
export function MovieHero(props: MovieHeroProps) {
  const { data } = props;
  const { movie, scene } = data;
  const { src, width, height, author, license } = movie.poster;
  return (
    <div className="-mt-16">
      {scene ? (
        <Scene label={movie.title} frames={[scene]} active={0} height="part">
          <div className="gutter pt-72 pb-8 md:pt-32">
            <HeroText {...props} />
          </div>
        </Scene>
      ) : (
        <Spotlight
          label={movie.title}
          image={{ src, width, height }}
          glow={movie.glow}
          note={
            license ? (
              <Link
                to={paths.credit(movie.slug)}
                className="underline decoration-edge underline-offset-3 hover:text-accent"
              >
                Poster: {author ? `${author}, ` : ''}
                {license.name}
              </Link>
            ) : undefined
          }
        >
          <HeroText {...props} />
        </Spotlight>
      )}
    </div>
  );
}

function HeroText({ data: { movie, hook }, listed, choices }: MovieHeroProps) {
  const [playing, setPlaying] = useState(false);
  const { trailerId, minutes } = movie;
  return (
    <div className="max-w-5xl">
      {hook ? (
        <p className="mb-3.5 max-w-[30em] text-lg leading-snug font-semibold md:text-[21px]">
          {hook}
        </p>
      ) : null}
      <h1 className="title text-[clamp(52px,9.4vw,148px)] wrap-break-word">
        {movie.title}
      </h1>
      <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-[17px] font-semibold">
        <span>{movie.year}</span>
        {minutes ? <span>{formatRuntime(minutes)}</span> : null}
        <span>{movie.genre}</span>
      </p>
      <div className="mt-6 flex flex-wrap gap-2.5">
        {trailerId ? (
          <Button onClick={() => setPlaying(true)}>
            <Play aria-hidden="true" fill="currentColor" />
            Play trailer
          </Button>
        ) : null}
        <ListButtons slug={movie.slug} listed={listed} />
        <AddToLists slug={movie.slug} lists={choices} isGuest={!listed} />
      </div>
      {trailerId ? (
        <TrailerDialog
          title={movie.title}
          trailerId={trailerId}
          open={playing}
          onClose={() => setPlaying(false)}
        />
      ) : null}
    </div>
  );
}
