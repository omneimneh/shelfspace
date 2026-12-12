import { ShelfItem } from '@shelfspace/ui/shelf';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { paths } from '../../paths.ts';
import type { Movie } from './movie.ts';

export type MovieItemProps = {
  movie: Movie;
  /** Turns the light down, such as for a movie that is leaving. */
  isDim?: boolean;
  /** Buttons below the details. */
  actions?: ReactNode;
};

export function MovieItem({ movie, isDim = false, actions }: MovieItemProps) {
  const { src, width, height, author, license } = movie.poster;
  return (
    <ShelfItem
      link={<Link to={paths.movie(movie.slug)}>{movie.title}</Link>}
      image={{ src, width, height }}
      glow={movie.glow}
      isDim={isDim}
      details={
        <>
          <span>{movie.year}</span>
          {movie.scores ? (
            <span>{movie.scores.rottenTomatoes}% critics</span>
          ) : null}
        </>
      }
      note={
        license || actions ? (
          <>
            {license ? (
              <Link
                to={paths.credit(movie.slug)}
                className="underline decoration-edge underline-offset-3 hover:text-accent"
              >
                Poster: {author ? `${author}, ` : ''}
                {license.name}
              </Link>
            ) : null}
            {actions}
          </>
        ) : undefined
      }
    />
  );
}
