import { Button, IconButton } from '@shelfspace/ui/button';
import { X } from '@shelfspace/ui/icons';
import { MovieItem } from '../catalog/movie-item.tsx';
import type { Movie } from '../catalog/movie.ts';
import { type ListName, listNames } from './list-name.ts';
import { useList } from './use-list.ts';

/** A movie on the member's own shelf, with ways to take it down. */
export function ListedMovie({ movie, on }: { movie: Movie; on: ListName }) {
  const { Form, form, list, problem } = useList(on);
  return (
    <MovieItem
      movie={movie}
      isDim={list !== on}
      actions={
        <Form {...form} className="mt-2 flex flex-wrap gap-1.5">
          <input type="hidden" name="slug" value={movie.slug} />
          {on === 'WATCHLIST' ? (
            <Button
              type="submit"
              size="small"
              variant="secondary"
              name="list"
              value="WATCHED"
              aria-label={`Mark watched: ${movie.title}`}
            >
              Mark watched
            </Button>
          ) : null}
          <IconButton
            type="submit"
            name="list"
            value=""
            label={`Remove ${movie.title} from ${listNames[on]}`}
          >
            <X aria-hidden="true" />
          </IconButton>
          {problem ? (
            <p role="alert" className="text-danger">
              {problem}
            </p>
          ) : null}
        </Form>
      }
    />
  );
}
