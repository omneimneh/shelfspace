import { Button } from '@shelfspace/ui/button';
import { ChoiceGroup } from '@shelfspace/ui/choice-group';
import { Reel } from '@shelfspace/ui/reel';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { paths } from '../../paths.ts';
import { ListButtons } from '../lists/list-buttons.tsx';
import type { ListedMovies } from '../lists/list-name.ts';
import type { ReelMovie } from './reel-data.server.ts';
import {
  isReelOrder,
  orderReel,
  type ReelOrder,
  reelOrders,
} from './reel-order.ts';

type MovieReelProps = { movies: ReelMovie[]; listed: ListedMovies };

export function MovieReel({ movies, listed }: MovieReelProps) {
  const navigate = useNavigate();
  const [order, setOrder] = useState<ReelOrder>('Year');
  const [active, setActive] = useState(movies[0]?.slug ?? '');
  const movie = movies.find(({ slug }) => slug === active);
  if (!movie) return null;

  const swapMovies = () =>
    navigate(paths.reelMix(Math.floor(Math.random() * 1e9)), {
      replace: true,
    });

  return (
    <Reel
      label="Movie reel"
      items={orderReel(movies, order).map(({ slug, title, glow, poster }) => ({
        key: slug,
        title,
        glow,
        image: { src: poster.src, width: poster.width, height: poster.height },
      }))}
      active={active}
      onChange={setActive}
      onOpen={(slug) => navigate(paths.movie(slug))}
      spinText="Surprise me"
      details={<Details movie={movie} />}
      actions={
        <>
          <Button asChild>
            <Link to={paths.movie(active)}>Open movie</Link>
          </Button>
          <ListButtons slug={active} listed={listed} lists={['WATCHLIST']} />
        </>
      }
      controls={
        <>
          <ChoiceGroup
            label="Order the reel by"
            options={reelOrders}
            value={[order]}
            onChange={([picked]) => {
              if (isReelOrder(picked)) setOrder(picked);
            }}
          />
          <Button size="small" variant="quiet" onClick={swapMovies}>
            Other movies
          </Button>
        </>
      }
    />
  );
}

function Details({ movie }: { movie: ReelMovie }) {
  const { slug, year, genre, directors, overview, poster } = movie;
  const { license, author } = poster;
  return (
    <>
      <p className="flex flex-wrap gap-x-5 font-semibold">
        <span>{year}</span>
        <span>{genre}</span>
        <span>{directors.join(', ')}</span>
        {license ? (
          <Link
            to={paths.credit(slug)}
            className="font-normal text-muted underline decoration-edge underline-offset-3 hover:text-accent"
          >
            Poster: {author ? `${author}, ` : ''}
            {license.name}
          </Link>
        ) : null}
      </p>
      <p className="mt-1 line-clamp-2 min-h-[2lh] max-w-3xl text-[17px]">
        {overview}
      </p>
    </>
  );
}
