import { Button } from '@shelfspace/ui/button';
import { Shuffle } from '@shelfspace/ui/icons';
import { type Range, RangeDial } from '@shelfspace/ui/range-dial';
import { Shelf } from '@shelfspace/ui/shelf';
import { type CSSProperties, useMemo, useState } from 'react';
import { busiestYears, moviesBetween, yearsAgo } from '../catalog/groups.ts';
import type { Movie } from '../catalog/movie.ts';
import { MovieItem } from '../catalog/movie-item.tsx';

const DEFAULT_LENGTH = 10;

/** Finds movies from a range of release years. */
export function TimeMachine({
  movies,
  thisYear,
}: {
  movies: Movie[];
  thisYear: number;
}) {
  const [years, setYears] = useState<Range>(() =>
    busiestYears(movies, DEFAULT_LENGTH, thisYear),
  );
  const { limits, amounts } = useMemo(
    () => measureYears(movies, thisYear),
    [movies, thisYear],
  );
  if (movies.length === 0) return null;

  const shown = moviesBetween(movies, years);
  const glow = shown[Math.floor(shown.length / 2)]?.glow ?? 'transparent';

  return (
    <div className="relative">
      <div
        key={glow}
        aria-hidden="true"
        style={{ '--glow': glow } as CSSProperties}
        className="absolute inset-0 bg-radial-[60%_50%_at_50%_30%] from-(--glow)/30 to-transparent transition-opacity duration-1000 starting:opacity-0"
      />
      <div className="relative">
        <Shelf
          title="Time machine"
          listKey={years.join('-')}
          empty="No movies from these years yet. Move the window to a bright bar."
          controls={
            <>
              <Button
                variant="secondary"
                className="min-h-11"
                onClick={() => setYears(jump(movies, years, limits))}
              >
                <Shuffle aria-hidden="true" />
                Surprise me
              </Button>
              <div className="min-w-0 basis-full pt-4">
                <RangeDial
                  labels={{
                    both: 'Release years',
                    start: 'First year',
                    end: 'Last year',
                  }}
                  limits={limits}
                  value={years}
                  onChange={setYears}
                  describe={(passing) => {
                    const count = moviesBetween(movies, passing).length;
                    return `${count} ${count === 1 ? 'movie' : 'movies'}, ${yearsAgo(passing, thisYear)}`;
                  }}
                  amounts={amounts}
                />
              </div>
            </>
          }
        >
          {shown.map((movie) => (
            <MovieItem key={movie.slug} movie={movie} />
          ))}
        </Shelf>
      </div>
    </div>
  );
}

function measureYears(movies: Movie[], thisYear: number) {
  const amounts = new Map<number, number>();
  for (const { year } of movies)
    amounts.set(year, (amounts.get(year) ?? 0) + 1);
  const oldest = Math.min(thisYear - DEFAULT_LENGTH + 1, ...amounts.keys());
  const limits: Range = [Math.floor(oldest / 10) * 10, thisYear];
  return { limits, amounts };
}

/** Lands around a random movie outside the current years, when there is one. */
function jump(movies: Movie[], [first, last]: Range, [min, max]: Range): Range {
  const outside = movies.filter(({ year }) => year < first || year > last);
  const movie = outside[Math.floor(Math.random() * outside.length)];
  if (!movie) return [first, last];
  const length = last - first;
  const start = movie.year - Math.floor(Math.random() * (length + 1));
  const inside = Math.min(Math.max(start, min), max - length);
  return [inside, inside + length];
}
