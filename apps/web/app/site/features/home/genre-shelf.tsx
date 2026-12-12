import { ChoiceGroup } from '@shelfspace/ui/choice-group';
import { Shelf } from '@shelfspace/ui/shelf';
import { useState } from 'react';
import { groupMovies, largestGroup } from '../catalog/groups.ts';
import type { Movie } from '../catalog/movie.ts';
import { MovieItem } from '../catalog/movie-item.tsx';

export function GenreShelf({ movies }: { movies: Movie[] }) {
  const groups = groupMovies(movies, (movie) => movie.genre);
  const [genre, setGenre] = useState(largestGroup(groups)?.name ?? '');
  const shown = groups.find(({ name }) => name === genre)?.movies ?? [];
  if (groups.length === 0) return null;
  return (
    <Shelf
      title="Movies by genre"
      listKey={genre}
      controls={
        <ChoiceGroup
          label="Genre"
          options={groups.map(({ name }) => name)}
          value={[genre]}
          onChange={([next = genre]) => setGenre(next)}
        />
      }
    >
      {shown.map((movie) => (
        <MovieItem key={movie.slug} movie={movie} />
      ))}
    </Shelf>
  );
}
