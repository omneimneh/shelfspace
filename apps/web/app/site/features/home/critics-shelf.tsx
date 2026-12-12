import { Shelf } from '@shelfspace/ui/shelf';
import type { Movie } from '../catalog/movie.ts';
import { MovieItem } from '../catalog/movie-item.tsx';

const GOOD_SCORE = 95;

export function CriticsShelf({ movies }: { movies: Movie[] }) {
  const score = (movie: Movie) => movie.scores?.rottenTomatoes ?? 0;
  const best = movies
    .filter((movie) => score(movie) >= GOOD_SCORE)
    .sort((a, b) => score(b) - score(a));
  if (best.length === 0) return null;
  return (
    <Shelf title="Critics vote on these">
      {best.map((movie) => (
        <MovieItem key={movie.slug} movie={movie} />
      ))}
    </Shelf>
  );
}
