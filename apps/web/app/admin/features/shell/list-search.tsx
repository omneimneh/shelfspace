import { SearchField } from '@shelfspace/ui/search-field';
import { useEffect, useRef } from 'react';
import { Form, useSubmit } from 'react-router';

export type ListSearchProps = {
  label: string;
  words: string;
  /** Other choices in the address that the search keeps. */
  keep?: Record<string, string>;
};

/** Waiting this long means that someone has stopped typing. */
const TYPING_PAUSE = 300;

/** Searches a long list while people type. The words stay in the address. */
export function ListSearch({ label, words, keep = {} }: ListSearchProps) {
  const submit = useSubmit();
  const typing = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(typing.current), []);
  return (
    <Form role="search" className="w-full max-w-sm">
      {Object.entries(keep).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <SearchField
        label={label}
        name="q"
        maxLength={100}
        defaultValue={words}
        onChange={({ currentTarget: { form } }) => {
          clearTimeout(typing.current);
          typing.current = setTimeout(
            () => submit(form, { replace: true, preventScrollReset: true }),
            TYPING_PAUSE,
          );
        }}
      />
    </Form>
  );
}
