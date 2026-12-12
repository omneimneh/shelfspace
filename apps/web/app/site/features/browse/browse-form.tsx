import { Disclosure } from '@shelfspace/ui/disclosure';
import { SearchField } from '@shelfspace/ui/search-field';
import { Select } from '@shelfspace/ui/select';
import { Switch } from '@shelfspace/ui/switch';
import { useEffect, useRef } from 'react';
import { Form, useNavigate, useNavigation } from 'react-router';
import { paths } from '../../paths.ts';
import type { BrowseResult } from './browse.server.ts';

/** Waiting this long means that someone has stopped typing. */
const TYPING_PAUSE = 300;

/** Stands for no filter. It never reaches the address. */
const ANY = 'any';

/** The address holds every choice, so a search can be shared or reloaded. */
export function BrowseForm({ result }: { result: BrowseResult }) {
  const { words, sort, sorts } = result;
  const navigate = useNavigate();
  const { location: next } = useNavigation();
  const form = useRef<HTMLFormElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const typing = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Shows a new choice at once, while its movies are still on their way.
  const pending =
    next?.pathname === paths.movies ? new URLSearchParams(next.search) : null;

  const apply = (change?: { name: string; value: string }) => {
    if (!form.current) return;
    clearTimeout(typing.current);
    const choices = new FormData(form.current);
    if (change) choices.set(change.name, change.value);
    const query = new URLSearchParams();
    for (const [name, value] of choices) {
      const isDefault = value === (name === 'sort' ? sorts[0]?.value : ANY);
      if (value && !isDefault) query.set(name, String(value));
    }
    navigate(
      { pathname: paths.movies, search: query.toString() },
      { replace: true, preventScrollReset: true },
    );
  };
  const applySoon = () => {
    clearTimeout(typing.current);
    typing.current = setTimeout(apply, TYPING_PAUSE);
  };

  useEffect(() => () => clearTimeout(typing.current), []);

  // The top bar, the back button, and links also change the words.
  useEffect(() => {
    const field = search.current;
    if (field && field !== document.activeElement) field.value = words;
  }, [words]);

  const blank = (
    name: 'genre' | 'decade' | 'service',
    label: string,
    nameOf = (option: string) => option,
  ) => {
    const { options, picked } = result[name];
    return (
      <Select
        label={label}
        name={name}
        variant="inline"
        value={pending ? (pending.get(name) ?? ANY) : (picked?.slug ?? ANY)}
        onChange={(value) => apply({ name, value })}
        options={[
          { value: ANY, text: `any ${name}` },
          ...options.map((option) => ({
            value: option.slug,
            text: nameOf(option.name),
          })),
        ]}
      />
    );
  };

  const extra = (
    name: 'country' | 'length' | 'access',
    label: string,
    any: string,
  ) => {
    const { options, picked } = result[name];
    return (
      <Select
        label={label}
        name={name}
        variant="form"
        value={pending ? (pending.get(name) ?? ANY) : (picked?.slug ?? ANY)}
        onChange={(value) => apply({ name, value })}
        options={[
          { value: ANY, text: any },
          ...options.map((option) => ({
            value: option.slug,
            text: option.name,
          })),
        ]}
      />
    );
  };
  const { country, length, access, hasTrailer } = result;
  const extraCount = [
    country.picked,
    length.picked,
    access.picked,
    hasTrailer,
  ].filter(Boolean).length;

  return (
    <Form
      ref={form}
      action={paths.movies}
      role="search"
      aria-label="Movies"
      onSubmit={(event) => {
        event.preventDefault();
        apply();
      }}
      className="gutter pt-7"
    >
      <p className="title text-[clamp(40px,6vw,92px)] leading-[1.14]">
        Show me {blank('genre', 'Genre')} from{' '}
        {blank('decade', 'Decade', (decade) => `the ${decade}`)} on{' '}
        {blank('service', 'Streaming service')}
      </p>
      <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="w-full max-w-md">
          <SearchField
            ref={search}
            label="Search by title, director, or actor"
            name="q"
            maxLength={100}
            defaultValue={words}
            onChange={applySoon}
          />
        </div>
        <Select
          label="Sort by"
          name="sort"
          value={pending ? (pending.get('sort') ?? sorts[0]?.value) : sort}
          options={sorts}
          onChange={(value) => apply({ name: 'sort', value })}
        />
      </div>
      <div className="mt-3">
        <Disclosure
          title="More filters"
          note={extraCount ? `${extraCount} on` : undefined}
          defaultOpen={extraCount > 0}
        >
          <div className="grid max-w-5xl items-end gap-x-5 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
            {extra('country', 'Country', 'Any country')}
            {extra('length', 'Length', 'Any length')}
            {extra('access', 'How to watch', 'Any way')}
            <Switch
              label="Has a trailer"
              name="trailer"
              value="yes"
              checked={pending ? pending.has('trailer') : hasTrailer}
              onChange={(isOn) =>
                apply({ name: 'trailer', value: isOn ? 'yes' : '' })
              }
              className="h-13 items-center"
            />
          </div>
        </Disclosure>
      </div>
    </Form>
  );
}
