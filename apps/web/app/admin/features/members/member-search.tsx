import { SearchField } from '@shelfspace/ui/search-field';
import { useEffect, useRef } from 'react';
import { Form, useSubmit } from 'react-router';

/** Waiting this long means that someone has stopped typing. */
const TYPING_PAUSE = 300;

export function MemberSearch({ words }: { words: string }) {
  const submit = useSubmit();
  const typing = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(typing.current), []);
  return (
    <Form role="search" className="mt-7 max-w-sm">
      <SearchField
        label="Search by name or email"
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
