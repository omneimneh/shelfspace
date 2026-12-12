import { SuggestField } from '@shelfspace/ui/suggest-field';
import { useEffect, useRef } from 'react';
import { Form, useFetcher, useNavigate } from 'react-router';
import type { loader } from '../../pages/suggestions.ts';
import { paths } from '../../paths.ts';

/** Waiting this long means that someone has stopped typing. */
const TYPING_PAUSE = 150;

/** Suggests movies, and searches for the words when someone presses Enter. */
export function MovieSearch() {
  const navigate = useNavigate();
  const fetcher = useFetcher<typeof loader>();
  const typing = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(typing.current), []);

  const search = (words: string) => {
    clearTimeout(typing.current);
    typing.current = setTimeout(
      () => fetcher.load(paths.suggestions(words)),
      TYPING_PAUSE,
    );
  };
  return (
    <Form
      action={paths.movies}
      role="search"
      onSubmit={() => clearTimeout(typing.current)}
    >
      <SuggestField
        label="Search movies"
        name="q"
        suggestions={(fetcher.data?.movies ?? []).map(
          ({ slug, title, year, directors, poster }) => ({
            value: slug,
            title,
            detail: [year, directors[0]].filter(Boolean).join(', '),
            image: poster,
          }),
        )}
        onSearch={search}
        onPick={(slug) => navigate(paths.movie(slug))}
      />
    </Form>
  );
}
