import { Link } from 'react-router';
import { paths } from '../../paths.ts';
import type { MovieData } from './movie-data.server.ts';

export function MovieCast({ cast }: { cast: MovieData['movie']['cast'] }) {
  if (cast.length === 0) return null;
  return (
    <section className="gutter pt-14">
      <h2 className="mb-4 text-[28px] leading-tight font-extrabold tracking-tight">
        Cast
      </h2>
      <ul className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
        {cast.map(({ name, role }) => (
          <li key={name} className="border-t border-line py-4">
            <Link
              to={paths.search(name)}
              className="condensed text-[26px] leading-none hover:text-accent"
            >
              {name}
            </Link>
            {role ? <p className="mt-1 text-muted">{role}</p> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
