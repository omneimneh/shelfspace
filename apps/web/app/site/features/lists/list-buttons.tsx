import { Button } from '@shelfspace/ui/button';
import { Check, Plus } from '@shelfspace/ui/icons';
import { Link, useLocation } from 'react-router';
import { paths } from '../../paths.ts';
import { type ListedMovies, type ListName, listNames } from './list-name.ts';
import { useList } from './use-list.ts';

export type ListButtonsProps = {
  slug: string;
  listed: ListedMovies;
  /** The lists to offer. */
  lists?: ListName[];
};

/** Puts a movie on a list, or takes it off. Guests go to sign in first. */
export function ListButtons({
  slug,
  listed,
  lists = ['WATCHLIST', 'WATCHED'],
}: ListButtonsProps) {
  return listed ? (
    <MemberButtons
      // Each movie starts without the changes of the last one.
      key={slug}
      slug={slug}
      saved={listed[slug] ?? null}
      lists={lists}
    />
  ) : (
    <GuestButtons lists={lists} />
  );
}

function MemberButtons({
  slug,
  saved,
  lists,
}: {
  slug: string;
  saved: ListName | null;
  lists: ListName[];
}) {
  const { Form, form, list, problem } = useList(saved);
  return (
    <Form {...form} className="contents">
      <input type="hidden" name="slug" value={slug} />
      {lists.map((name) => {
        const isOn = list === name;
        const Icon = isOn ? Check : Plus;
        return (
          <Button
            key={name}
            type="submit"
            variant="secondary"
            name="list"
            value={isOn ? '' : name}
            aria-pressed={isOn}
          >
            <Icon aria-hidden="true" />
            {listNames[name]}
          </Button>
        );
      })}
      {problem ? (
        <p role="alert" className="basis-full text-danger">
          {problem}
        </p>
      ) : null}
    </Form>
  );
}

function GuestButtons({ lists }: { lists: ListName[] }) {
  const { pathname, search } = useLocation();
  return lists.map((name) => (
    <Button key={name} asChild variant="secondary">
      <Link to={paths.signIn(pathname + search)}>
        <Plus aria-hidden="true" />
        {listNames[name]}
      </Link>
    </Button>
  ));
}
