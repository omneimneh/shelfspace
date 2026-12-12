import { ExternalLink } from '@shelfspace/ui/icons';
import type { MovieData } from './movie-data.server.ts';

/** IMDb sells its ratings, so we link to them and never copy them. */
export function MovieRatings({ data: { movie } }: { data: MovieData }) {
  const { title, scores, imdbId } = movie;
  const imdb = `https://www.imdb.com/title/${imdbId}`;
  const search = encodeURIComponent(title);
  if (!scores && !imdbId) return null;
  return (
    <section>
      <h2 className="text-[28px] leading-tight font-extrabold tracking-tight">
        Ratings
      </h2>
      {scores ? (
        <ul className="mt-5 flex flex-wrap gap-x-9 gap-y-5">
          <Score
            value={`${scores.rottenTomatoes}%`}
            name="Rotten Tomatoes"
            href={`https://www.rottentomatoes.com/search?search=${search}`}
          />
          {scores.metacritic ? (
            <Score
              value={String(scores.metacritic)}
              name="Metacritic"
              href={`https://www.metacritic.com/search/${search}/`}
            />
          ) : null}
        </ul>
      ) : null}
      {imdbId ? (
        <ul className="mt-4">
          {[
            ['See the IMDb rating', `${imdb}/`],
            ['Parents guide on IMDb', `${imdb}/parentalguide`],
          ].map(([text, href]) => (
            <li key={text}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 font-semibold text-accent hover:text-foreground"
              >
                {text}
                <ExternalLink aria-hidden="true" className="size-4.5" />
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

function Score({
  value,
  name,
  href,
}: {
  value: string;
  name: string;
  href: string;
}) {
  return (
    <li>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="group block"
      >
        <span className="block title text-[46px] text-accent group-hover:text-foreground">
          {value}
        </span>
        <span className="mt-1 block font-semibold">{name}</span>
      </a>
    </li>
  );
}
