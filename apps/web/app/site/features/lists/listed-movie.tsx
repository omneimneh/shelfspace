import { Button } from '@shelfspace/ui/button';
import { Check } from '@shelfspace/ui/icons';
import { useFetcher } from 'react-router';
import { paths } from '../../paths.ts';
import type { action } from '../../pages/lists.tsx';
import type { Movie } from '../catalog/movie.ts';
import { type ListName, listNames } from './list-name.ts';
import { MovieTicket, RemoveButton } from './movie-ticket.tsx';
import { useList } from './use-list.ts';

type ListedMovieProps = {
  movie: Movie;
  on: ListName;
  onGone: (slug: string) => void;
};

/** A movie on the Watchlist or Watched. */
export function ListedMovie({ movie, on, onGone }: ListedMovieProps) {
  const { Form, form, list, isSaved, problem } = useList(on);
  const { slug, title } = movie;
  return (
    <MovieTicket
      movie={movie}
      isLeaving={list !== on}
      isGone={isSaved}
      onGone={onGone}
      problem={problem}
      action={
        on === 'WATCHLIST' ? (
          <Form {...form}>
            <input type="hidden" name="slug" value={slug} />
            <Button
              type="submit"
              size="small"
              variant="secondary"
              name="list"
              value="WATCHED"
              className="whitespace-nowrap max-sm:px-3"
              aria-label={`Mark watched: ${title}`}
            >
              <Check aria-hidden="true" />
              Mark watched
            </Button>
          </Form>
        ) : undefined
      }
      stub={
        <Form {...form}>
          <input type="hidden" name="slug" value={slug} />
          <RemoveButton
            title={title}
            from={listNames[on]}
            name="list"
            value=""
          />
        </Form>
      }
    />
  );
}

type CustomListedMovieProps = {
  movie: Movie;
  list: { id: string; name: string };
  onGone: (slug: string) => void;
};

/** A movie on a list that the member made. */
export function CustomListedMovie({
  movie,
  list,
  onGone,
}: CustomListedMovieProps) {
  const { Form, data, state } = useFetcher<typeof action>();
  return (
    <MovieTicket
      movie={movie}
      isLeaving={state !== 'idle'}
      isGone={data?.problem === null}
      onGone={onGone}
      problem={data?.problem}
      stub={
        <Form method="post" action={paths.lists}>
          <input type="hidden" name="id" value={list.id} />
          <input type="hidden" name="slug" value={movie.slug} />
          <RemoveButton
            title={movie.title}
            from={list.name}
            name="intent"
            value="put"
          />
        </Form>
      }
    />
  );
}
