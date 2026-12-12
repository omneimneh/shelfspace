import type { ImageCredit } from '../features/catalog/movie.ts';
import {
  sampleFeatured,
  sampleMovies,
} from '../features/catalog/sample-movies.ts';
import type { Route } from './+types/credits';

export const meta = () => [
  { title: 'Image credits | Shelfspace' },
  {
    name: 'description',
    content: 'Authors, sources, and licenses of the posters and film frames.',
  },
];

export function loader() {
  const titles = new Map(sampleMovies.map(({ slug, title }) => [slug, title]));
  return {
    posters: sampleMovies
      .map(({ slug, title, poster }) => ({
        id: slug,
        title,
        credit: poster.credit,
      }))
      .sort((a, b) => a.title.localeCompare(b.title)),
    frames: sampleFeatured.map(({ slug, scene }) => ({
      id: `${slug}-frame`,
      title: titles.get(slug) ?? slug,
      credit: scene.credit,
    })),
  };
}

type Entry = { id: string; title: string; credit: ImageCredit };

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
                  <a href={credit.license.url} className={link}>
                    {credit.license.name}
                  </a>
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
        Every image comes from Wikimedia Commons. We made each one smaller and
        saved it as WebP. Film frames can look cropped to fit your screen.
      </p>
      <CreditList
        title="Openly licensed posters"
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
