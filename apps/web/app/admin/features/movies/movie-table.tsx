import { Button } from '@shelfspace/ui/button';
import { Table, type TableColumn } from '@shelfspace/ui/table';
import { Link } from 'react-router';
import { paths } from '../../paths.ts';
import type { MovieRow } from './movies.server.ts';
import { describeGaps } from './statuses.ts';

export type MovieTableProps = {
  movies: MovieRow[];
  canPublish: boolean;
  /** Scores need permission from their owners, so they can be off. */
  showsScores: boolean;
  onPublish: (movie: MovieRow) => void;
  onUnpublish: (movie: MovieRow) => void;
};

const criticsColumn: TableColumn<MovieRow> = {
  header: 'Critics',
  wideOnly: true,
  cell: ({ scores }) => (scores ? `${scores.rottenTomatoes}%` : 'None yet'),
};

export function MovieTable({
  movies,
  canPublish,
  showsScores,
  onPublish,
  onUnpublish,
}: MovieTableProps) {
  const columns: TableColumn<MovieRow>[] = [
    {
      header: 'Movie',
      cell: (movie) => <MovieName movie={movie} />,
    },
    {
      header: 'Status',
      wideOnly: true,
      cell: (movie) => <Status movie={movie} />,
    },
    { header: 'Genre', wideOnly: true, cell: ({ genre }) => genre },
    ...(showsScores ? [criticsColumn] : []),
    {
      header: 'Trailer',
      wideOnly: true,
      cell: ({ trailerId }) => (trailerId ? 'Added' : 'Missing'),
    },
    {
      header: 'Actions',
      hideHeader: true,
      alignEnd: true,
      cell: (movie) => {
        if (!canPublish || movie.gaps.length) return null;
        const isLive = movie.status === 'PUBLISHED';
        return (
          <Button
            variant={isLive ? 'quiet' : 'secondary'}
            size="small"
            aria-label={`${isLive ? 'Unpublish' : 'Publish'} ${movie.title}`}
            onClick={() => (isLive ? onUnpublish : onPublish)(movie)}
          >
            {isLive ? 'Unpublish' : 'Publish'}
          </Button>
        );
      },
    },
  ];
  return (
    <Table
      label="Movies"
      columns={columns}
      rows={movies}
      rowKey={({ id }) => id}
    />
  );
}

function MovieName({ movie }: { movie: MovieRow }) {
  const { poster, status } = movie;
  return (
    <span className="flex items-center gap-4">
      <span className="w-11 shrink-0">
        {poster ? (
          <img
            src={poster.src}
            width={poster.width}
            height={poster.height}
            alt=""
            loading="lazy"
            className={`h-auto w-full border-b-2 ${status === 'PUBLISHED' ? 'border-accent' : 'border-line brightness-50'}`}
          />
        ) : (
          <span className="block aspect-2/3 border-2 border-dashed border-edge" />
        )}
      </span>
      <span>
        <Link
          to={paths.movie(movie.id)}
          className="text-[17px] font-semibold wrap-anywhere no-underline hover:text-accent"
        >
          {movie.title}
        </Link>
        <span className="block text-muted">
          {[movie.directors[0], movie.year].filter(Boolean).join(', ')}
        </span>
        <span className="md:hidden">
          <Status movie={movie} />
        </span>
      </span>
    </span>
  );
}

function Status({ movie: { status, gaps } }: { movie: MovieRow }) {
  if (status === 'PUBLISHED') return <span className="text-accent">Live</span>;
  return (
    <>
      Draft
      <span className="block text-[15px] text-muted">{describeGaps(gaps)}</span>
    </>
  );
}
