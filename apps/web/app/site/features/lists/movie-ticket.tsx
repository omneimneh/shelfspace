import { IconButton } from '@shelfspace/ui/button';
import { X } from '@shelfspace/ui/icons';
import { TicketCard } from '@shelfspace/ui/ticket-card';
import { type ReactNode, useEffect } from 'react';
import { Link } from 'react-router';
import { paths } from '../../paths.ts';
import type { Movie } from '../catalog/movie.ts';

export type MovieTicketProps = {
  movie: Movie;
  isLeaving: boolean;
  /** True once the API took the movie off this list. */
  isGone: boolean;
  onGone: (slug: string) => void;
  problem: string | null | undefined;
  action?: ReactNode;
  /** A form with a `RemoveButton`. */
  stub: ReactNode;
};

/** One movie on any list of the member. */
export function MovieTicket({
  movie,
  isLeaving,
  isGone,
  onGone,
  problem,
  action,
  stub,
}: MovieTicketProps) {
  const { src, width, height, author, license } = movie.poster;
  const { slug } = movie;
  useEffect(() => {
    if (isGone) onGone(slug);
  }, [isGone, onGone, slug]);

  return (
    <li>
      <TicketCard
        link={<Link to={paths.movie(movie.slug)}>{movie.title}</Link>}
        image={{ src, width, height }}
        glow={movie.glow}
        isDim={isLeaving}
        details={
          <>
            <p>{[movie.year, movie.genre].join(', ')}</p>
            <p>{movie.directors.join(', ')}</p>
            {license ? (
              <p className="relative w-fit text-[15px]">
                <Link
                  to={paths.credit(movie.slug)}
                  className="underline decoration-edge underline-offset-3 hover:text-accent"
                >
                  Poster: {author ? `${author}, ` : ''}
                  {license.name}
                </Link>
              </p>
            ) : null}
          </>
        }
        action={action}
        stub={stub}
      />
      {problem ? (
        <p role="alert" className="mt-2 text-danger">
          {problem}
        </p>
      ) : null}
    </li>
  );
}

export type RemoveButtonProps = {
  title: string;
  from: string;
  /** What the button sends with its form. */
  name: string;
  value: string;
};

export function RemoveButton({ title, from, ...field }: RemoveButtonProps) {
  return (
    <IconButton
      type="submit"
      label={`Remove ${title} from ${from}`}
      className="bg-transparent"
      {...field}
    >
      <X aria-hidden="true" />
    </IconButton>
  );
}
