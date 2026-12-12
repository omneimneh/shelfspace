import { FactList } from '@shelfspace/ui/fact-list';
import { Fragment } from 'react';
import { Link } from 'react-router';
import { paths } from '../../paths.ts';
import { decadeOf } from '../catalog/groups.ts';
import type { MovieData } from './movie-data.server.ts';

const link =
  'underline decoration-edge underline-offset-3 hover:text-accent hover:decoration-accent';

export function MovieFacts({ data: { movie } }: { data: MovieData }) {
  const decade = decadeOf(movie.year);
  return (
    <section aria-label="About">
      <p className="mb-6 text-[19px]">{movie.overview}</p>
      <FactList
        facts={[
          {
            name: movie.directors.length > 1 ? 'Directors' : 'Director',
            value: movie.directors.map((name, index) => (
              <Fragment key={name}>
                {index > 0 ? ', ' : null}
                <Link to={paths.search(name)} className={link}>
                  {name}
                </Link>
              </Fragment>
            )),
          },
          {
            name: movie.writers.length > 1 ? 'Writers' : 'Writer',
            value: movie.writers.join(', '),
          },
          { name: 'Music', value: movie.composers.join(', ') },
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
            name: movie.countries.length > 1 ? 'Countries' : 'Country',
            value: movie.countries.join(', '),
          },
        ]}
      />
    </section>
  );
}
