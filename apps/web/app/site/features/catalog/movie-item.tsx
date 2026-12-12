import { ShelfItem } from '@shelfspace/ui/shelf';
import { Link } from 'react-router';
import { paths } from '../../paths.ts';
import type { Movie } from './movie.ts';

export function MovieItem({ movie }: { movie: Movie }) {
  const { src, width, height, credit } = movie.poster;
  return (
    <ShelfItem
      link={<Link to={paths.movie(movie.slug)}>{movie.title}</Link>}
      image={{ src, width, height }}
      glow={movie.glow}
      details={
        <>
          <span>{movie.year}</span>
          {movie.scores ? (
            <span>{movie.scores.rottenTomatoes}% critics</span>
          ) : null}
        </>
      }
      note={
        credit.license ? (
          <Link
            to={paths.credit(movie.slug)}
            className="underline decoration-edge underline-offset-3 hover:text-accent"
          >
            Poster: {credit.author}, {credit.license.name}
          </Link>
        ) : undefined
      }
    />
  );
}
