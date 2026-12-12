type Sortable = { title: string; year: number; genre: string; glow: string };

const comparers = {
  Year: (a: Sortable, b: Sortable) => a.year - b.year,
  Color: (a: Sortable, b: Sortable) => hueOf(a.glow) - hueOf(b.glow),
  Genre: (a: Sortable, b: Sortable) =>
    a.genre.localeCompare(b.genre, 'en') || a.year - b.year,
};

export type ReelOrder = keyof typeof comparers;
export const reelOrders = Object.keys(comparers) as ReelOrder[];

export const isReelOrder = (name: string | undefined): name is ReelOrder =>
  reelOrders.some((order) => order === name);

export function orderReel<Movie extends Sortable>(
  movies: Movie[],
  order: ReelOrder,
) {
  return movies.toSorted(
    (a, b) => comparers[order](a, b) || a.title.localeCompare(b.title, 'en'),
  );
}

/** The place of a color on the color wheel, from 0 to 360. Grays come last. */
export function hueOf(hex: string) {
  const [red = 0, green = 0, blue = 0] = [1, 3, 5].map((start) =>
    Number.parseInt(hex.slice(start, start + 2), 16),
  );
  const most = Math.max(red, green, blue);
  const range = most - Math.min(red, green, blue);
  if (range < 20) return 361;
  const sector =
    most === red
      ? (green - blue) / range + 6
      : most === green
        ? (blue - red) / range + 2
        : (red - green) / range + 4;
  return (sector % 6) * 60;
}
