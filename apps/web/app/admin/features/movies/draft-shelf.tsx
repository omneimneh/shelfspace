import { Button } from '@shelfspace/ui/button';
import { Shelf, ShelfItem } from '@shelfspace/ui/shelf';
import { Link } from 'react-router';
import { paths } from '../../paths.ts';
import type { MovieRow } from './movies.server.ts';
import { describeGaps } from './statuses.ts';

export type DraftShelfProps = {
  drafts: MovieRow[];
  /** Leave it out when the viewer cannot publish. */
  onPublish?: ((movie: MovieRow) => void) | undefined;
};

/** Drafts stand in the dark until someone publishes them. */
export function DraftShelf({ drafts, onPublish }: DraftShelfProps) {
  return (
    <Shelf title="Drafts">
      {drafts.map((movie) => (
        <ShelfItem
          key={movie.id}
          link={<Link to={paths.movie(movie.id)}>{movie.title}</Link>}
          details={describeGaps(movie.gaps)}
          image={movie.poster ?? undefined}
          isDim
          glow={movie.glow}
          note={
            onPublish && movie.gaps.length === 0 ? (
              <Button
                size="small"
                aria-label={`Publish ${movie.title}`}
                onClick={() => onPublish(movie)}
              >
                Publish
              </Button>
            ) : undefined
          }
        />
      ))}
    </Shelf>
  );
}
