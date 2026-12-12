import { FactList } from '@shelfspace/ui/fact-list';
import { Link } from 'react-router';
import { paths } from '../../paths.ts';
import { decadeOf } from '../catalog/groups.ts';
import type { MovieData } from './movie-data.server.ts';

const link =
  'underline decoration-edge underline-offset-3 hover:text-accent hover:decoration-accent';

export function MovieFacts({ data: { movie, details } }: { data: MovieData }) {
  const decade = decadeOf(movie.year);
  return (
    <section aria-label="About">
      <p className="mb-6 text-[19px]">{details.overview}</p>
      <FactList
        facts={[
          {
            name: 'Director',
            value: (
              <Link to={paths.search(movie.director)} className={link}>
                {movie.director}
              </Link>
            ),
          },
          {
            name: details.writers.length > 1 ? 'Writers' : 'Writer',
            value: details.writers.join(', '),
          },
          { name: 'Music', value: details.composers.join(', ') },
          {
            name: 'Genre',
            value: (
              <Link
                to={paths.moviesBy({ genre: movie.genre })}
                className={link}
              >
                {movie.genre}
              </Link>
            ),
          },
          {
            name: 'Decade',
            value: (
              <Link to={paths.moviesBy({ decade })} className={link}>
                {decade}
              </Link>
            ),
          },
          {
            name: details.countries.length > 1 ? 'Countries' : 'Country',
            value: details.countries.join(', '),
          },
        ]}
      />
    </section>
  );
}
