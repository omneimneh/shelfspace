import { Button } from '@shelfspace/ui/button';
import { PosterFan } from '@shelfspace/ui/poster-fan';
import { Link } from 'react-router';
import { paths } from '../../paths.ts';
import type { Movie } from '../catalog/movie.ts';

const FAN = ['charade', 'dracula', 'psycho', 'gilda', 'lawrence-of-arabia'];

export function ReelInvite({ movies }: { movies: Movie[] }) {
  const posters = movies
    .filter(({ slug }) => FAN.includes(slug))
    .map(({ poster: { src, width, height } }) => ({ src, width, height }));
  return (
    <section className="mt-16 grid items-center gap-x-16 gap-y-10 overflow-hidden bg-[radial-gradient(60%_120%_at_78%_50%,rgb(226_80_42/0.5),transparent_70%)] gutter py-16 md:grid-cols-2">
      <div>
        <h2 className="title text-[clamp(48px,6.4vw,96px)]">
          Nobody can pick?
        </h2>
        <p className="mt-4 mb-6 max-w-md text-[19px]">
          Throw the reel. Where it stops is what you watch tonight.
        </p>
        <Button asChild>
          <Link to={paths.reel}>Spin the reel</Link>
        </Button>
      </div>
      <PosterFan posters={posters} />
    </section>
  );
}
