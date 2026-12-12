import { Button } from '@shelfspace/ui/button';
import { Dialog } from '@shelfspace/ui/dialog';
import { useState } from 'react';
import { Form } from 'react-router';
import { paths } from '../../paths.ts';
import { ListNameDialog } from './list-name-dialog.tsx';

export type CustomListActionsProps = { list: { id: string; name: string } };

/** Renames or deletes a list that the member made. */
export function CustomListActions({ list }: CustomListActionsProps) {
  const [open, setOpen] = useState<'rename' | 'delete' | null>(null);
  const close = () => setOpen(null);
  return (
    <div className="flex gap-1.5">
      <Button
        variant="secondary"
        size="small"
        onClick={() => setOpen('rename')}
      >
        Rename
      </Button>
      <Button variant="quiet" size="small" onClick={() => setOpen('delete')}>
        Delete list
      </Button>
      <ListNameDialog open={open === 'rename'} onClose={close} list={list} />
      <Dialog
        title={`Delete ${list.name}?`}
        open={open === 'delete'}
        onClose={close}
      >
        <p>The list goes away for good. Its movies stay on your other lists.</p>
        <Form
          method="post"
          action={paths.lists}
          className="mt-6 flex flex-wrap gap-3"
        >
          <input type="hidden" name="id" value={list.id} />
          <Button type="submit" name="intent" value="delete">
            Delete
          </Button>
          <Button variant="secondary" onClick={close}>
            Keep it
          </Button>
        </Form>
      </Dialog>
    </div>
  );
}
