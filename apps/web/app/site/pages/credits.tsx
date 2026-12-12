import { listAllMovies } from '../features/catalog/catalog.server.ts';
import type { SourcedImage } from '../features/catalog/movie.ts';
import { listFrames } from '../features/credits/frames.server.ts';
import { pageMeta } from '../page-meta.ts';
import { paths } from '../paths.ts';
import type { Route } from './+types/credits';

export const meta = ({ matches }: Route.MetaArgs) =>
  pageMeta(matches, {
    title: 'Image credits',
    description:
      'Authors, sources, and licenses of the posters and film frames.',
    path: paths.credits,
  });

export async function loader() {
  const [movies, frames] = await Promise.all([listAllMovies(), listFrames()]);
  return {
    posters: movies
      .map(({ slug, title, poster }) => ({ id: slug, title, credit: poster }))
      .sort((a, b) => a.title.localeCompare(b.title)),
    frames,
  };
}

type Entry = { id: string; title: string; credit: SourcedImage };

const link = 'underline underline-offset-3 hover:text-accent';

function CreditList({ title, entries }: { title: string; entries: Entry[] }) {
  if (entries.length === 0) return null;
  return (
    <section className="mt-12">
      <h2 className="mb-3 text-2xl font-extrabold">{title}</h2>
      <ul className="grid gap-x-10 md:grid-cols-2">
        {entries.map(({ id, title: movie, credit }) => (
          <li
            key={id}
            id={id}
            className="border-t border-line py-3 target:border-accent target:bg-accent/15"
          >
            <p className="font-semibold">{movie}</p>
            <p className="text-[15px] wrap-anywhere text-muted">
              <a href={credit.source} className={link}>
                “{credit.file}”
              </a>
              {credit.author ? ` by ${credit.author}` : ''}
              {credit.license ? (
                <>
                  ,{' '}
                  {credit.license.url ? (
                    <a href={credit.license.url} className={link}>
                      {credit.license.name}
                    </a>
                  ) : (
                    credit.license.name
                  )}
                </>
              ) : null}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Credits({ loaderData }: Route.ComponentProps) {
  const { posters, frames } = loaderData;
  return (
    <div className="max-w-6xl gutter pt-8">
      <h1 className="title text-[clamp(52px,8vw,112px)]">Image credits</h1>
      <p className="mt-5 max-w-2xl text-lg">
        Each name links to the source of the image. We made every image smaller
        and saved it in another format. Film frames can look cropped to fit your
        screen.
      </p>
      <CreditList
        title="Posters used under a license"
        entries={posters.filter(({ credit }) => credit.license)}
      />
      <CreditList
        title="Posters in the public domain in the United States"
        entries={posters.filter(({ credit }) => !credit.license)}
      />
      <CreditList
        title="Film frames in the public domain in the United States"
        entries={frames}
      />
    </div>
  );
}
