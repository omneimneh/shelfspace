import { Button } from '@shelfspace/ui/button';
import { Dialog } from '@shelfspace/ui/dialog';
import { Plus } from '@shelfspace/ui/icons';
import { Switch } from '@shelfspace/ui/switch';
import { TextField } from '@shelfspace/ui/text-field';
import { useEffect, useRef, useState } from 'react';
import { Link, useFetcher, useLocation } from 'react-router';
import type { action } from '../../pages/lists.tsx';
import { paths } from '../../paths.ts';
import type { ListChoice } from './custom-lists.server.ts';

export type AddToListsProps = {
  slug: string;
  lists: ListChoice[];
  isGuest: boolean;
};

/** Puts a movie on lists that the member made, or on a new one. */
export function AddToLists({ slug, lists, isGuest }: AddToListsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { pathname, search } = useLocation();
  const text = (
    <>
      <Plus aria-hidden="true" />
      Add to a list
    </>
  );
  if (isGuest)
    return (
      <Button asChild variant="quiet">
        <Link to={paths.signIn(pathname + search)}>{text}</Link>
      </Button>
    );
  return (
    <>
      <Button variant="quiet" onClick={() => setIsOpen(true)}>
        {text}
      </Button>
      <Dialog
        title="Add to a list"
        open={isOpen}
        onClose={() => setIsOpen(false)}
      >
        {lists.length ? (
          <ul className="mb-6 max-h-[40svh] overflow-y-auto border-b-2 border-line pb-3">
            {lists.map((list) => (
              <ListSwitch key={list.id} slug={slug} list={list} />
            ))}
          </ul>
        ) : null}
        <NewListForm slug={slug} />
      </Dialog>
    </>
  );
}

function ListSwitch({ slug, list }: { slug: string; list: ListChoice }) {
  const { submit, formData, data } = useFetcher<typeof action>();
  return (
    <li className="py-2 pr-1">
      <Switch
        label={list.name}
        checked={formData ? formData.get('isOn') === 'yes' : list.isOn}
        onChange={(isOn) =>
          submit(
            { intent: 'put', id: list.id, slug, isOn: isOn ? 'yes' : '' },
            { method: 'post', action: paths.lists },
          )
        }
      />
      {data?.problem && !formData ? (
        <p role="alert" className="text-danger">
          {data.problem}
        </p>
      ) : null}
    </li>
  );
}

function NewListForm({ slug }: { slug: string }) {
  const { Form, data, state } = useFetcher<typeof action>();
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (data?.problem === null) form.current?.reset();
  }, [data]);
  return (
    <Form
      ref={form}
      method="post"
      action={paths.lists}
      noValidate
      className="flex flex-wrap items-end gap-3"
    >
      <input type="hidden" name="intent" value="create" />
      <input type="hidden" name="slug" value={slug} />
      <div className="min-w-48 flex-1">
        <TextField
          label="New list"
          name="name"
          error={data?.problem ?? undefined}
          maxLength={60}
          autoComplete="off"
        />
      </div>
      <Button type="submit" disabled={state !== 'idle'}>
        Create
      </Button>
    </Form>
  );
}
