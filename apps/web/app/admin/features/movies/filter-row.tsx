import { Disclosure } from '@shelfspace/ui/disclosure';
import { Select } from '@shelfspace/ui/select';
import { useSearchParams } from 'react-router';
import { listDecades, missing, sorts } from './filters.ts';

const ANY = 'any';

export type FilterRowProps = {
  genres: string[];
  genre: string | null;
  decade: string | null;
  missing: string;
  sort: string;
};

/** Narrows and sorts the catalog. The address keeps every choice. */
export function FilterRow({ genres, ...picked }: FilterRowProps) {
  const [, setQuery] = useSearchParams();
  const choose = (name: string, fallback: string) => (value: string) =>
    setQuery(
      (query) => {
        if (value === fallback) query.delete(name);
        else query.set(name, value);
        query.delete('page');
        return query;
      },
      { preventScrollReset: true },
    );
  const withAny = (any: string, names: string[]) => [
    { value: ANY, text: any },
    ...names.map((name) => ({ value: name, text: name })),
  ];
  const count = [
    picked.genre,
    picked.decade,
    picked.missing !== missing[0].value,
  ].filter(Boolean).length;
  return (
    <Disclosure
      title="Filter and sort"
      note={count ? `${count} on` : undefined}
      defaultOpen={count > 0}
    >
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <Select
          label="Genre"
          variant="form"
          value={picked.genre ?? ANY}
          options={withAny('Any genre', genres)}
          onChange={choose('genre', ANY)}
        />
        <Select
          label="Decade"
          variant="form"
          value={picked.decade ?? ANY}
          options={withAny('Any decade', listDecades())}
          onChange={choose('decade', ANY)}
        />
        <Select
          label="Missing"
          variant="form"
          value={picked.missing}
          options={[...missing]}
          onChange={choose('missing', missing[0].value)}
        />
        <Select
          label="Sort by"
          variant="form"
          value={picked.sort}
          options={[...sorts]}
          onChange={choose('sort', sorts[0].value)}
        />
      </div>
    </Disclosure>
  );
}
