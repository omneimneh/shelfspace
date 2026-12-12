import { ChoiceGroup } from '@shelfspace/ui/choice-group';
import { Shelf } from '@shelfspace/ui/shelf';
import { useState } from 'react';
import type { Movie } from '../catalog/movie.ts';
import { MovieItem } from '../catalog/movie-item.tsx';

export function ServiceShelf({ movies }: { movies: Movie[] }) {
  const services = [...new Set(movies.flatMap((movie) => movie.services))];
  const [picked, setPicked] = useState(services.slice(0, 2));
  const matches = movies.filter((movie) =>
    movie.services.some((service) => picked.includes(service)),
  );
  return (
    <>
      <Shelf
        title="Movies on your services"
        controls={
          <div className="min-w-0 basis-full">
            <ChoiceGroup
              label="Your services"
              variant="ticket"
              multiple
              options={services.toSorted().map((service) => ({
                value: service,
                detail: countMovies(movies, service),
              }))}
              value={picked}
              onChange={setPicked}
            />
          </div>
        }
        empty="Pick a service to fill this shelf."
      >
        {matches.map((movie) => (
          <MovieItem key={movie.slug} movie={movie} />
        ))}
      </Shelf>
      <p className="gutter text-[15px] text-muted">
        Sample data. Real streaming services will follow.
      </p>
    </>
  );
}

function countMovies(movies: Movie[], service: string) {
  const count = movies.filter((movie) =>
    movie.services.includes(service),
  ).length;
  return count === 1 ? '1 movie' : `${count} movies`;
}
