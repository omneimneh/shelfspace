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
  const { Form, data, state } = useFetcher<typeof action>();
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    if (data?.problem === null) close.current();
  }, [data]);
  return (
    <Dialog
      title={list ? 'Rename the list' : 'New list'}
      open={open}
      onClose={onClose}
    >
      <Form
        method="post"
        action={paths.lists}
        noValidate
        className="grid gap-5"
      >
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
    </Dialog>
  );
}
