import { Button } from '@shelfspace/ui/button';
import { Dialog } from '@shelfspace/ui/dialog';
import { TextField } from '@shelfspace/ui/text-field';
import { useEffect, useRef } from 'react';
import { useFetcher } from 'react-router';
import type { action } from '../../pages/lists.tsx';
import { paths } from '../../paths.ts';

export type ListNameDialogProps = {
  open: boolean;
  onClose: () => void;
  /** Leave it out to make a new list. */
  list?: { id: string; name: string };
};

export function ListNameDialog({ open, onClose, list }: ListNameDialogProps) {
  return (
    <Dialog
      title={list ? 'Rename the list' : 'New list'}
      open={open}
      onClose={onClose}
    >
      {/* It leaves the page with the dialog, so old problems never return. */}
      <ListNameForm onDone={onClose} list={list} />
    </Dialog>
  );
}

type ListNameFormProps = {
  onDone: () => void;
  list: ListNameDialogProps['list'] | undefined;
};

function ListNameForm({ onDone, list }: ListNameFormProps) {
  const { Form, data, state } = useFetcher<typeof action>();
  const done = useRef(onDone);
  done.current = onDone;
  const isSaving = useRef(false);
  const lastAnswer = useRef(data);
  useEffect(() => {
    if (state !== 'idle') {
      isSaving.current = true;
      return;
    }
    if (!isSaving.current) return;
    isSaving.current = false;
    // A new list answers with a redirect, which keeps the data from before.
    const isNewAnswer = data !== lastAnswer.current;
    lastAnswer.current = data;
    if (!isNewAnswer || !data?.problem) done.current();
  }, [state, data]);
  return (
    <Form method="post" action={paths.lists} noValidate className="grid gap-5">
      <input type="hidden" name="intent" value={list ? 'rename' : 'create'} />
      {list ? <input type="hidden" name="id" value={list.id} /> : null}
      <TextField
        label="Name"
        name="name"
        hint="Such as Rainy Sundays. Only you can see it."
        defaultValue={list?.name}
        error={data?.problem ?? undefined}
        maxLength={60}
        autoComplete="off"
      />
      <Button
        type="submit"
        disabled={state !== 'idle'}
        className="justify-self-start"
      >
        {list ? 'Save' : 'Create list'}
      </Button>
    </Form>
  );
}
