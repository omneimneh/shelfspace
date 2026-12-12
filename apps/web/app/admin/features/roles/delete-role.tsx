import { Button } from '@shelfspace/ui/button';
import { Dialog } from '@shelfspace/ui/dialog';
import { useState } from 'react';
import { useSubmit } from 'react-router';
import type { Role } from './roles.server.ts';

export function DeleteRole({ role }: { role: Role }) {
  const [isAsking, setIsAsking] = useState(false);
  const submit = useSubmit();
  const isEmpty = role.memberCount === 0;
  return (
    <>
      <Button variant="secondary" onClick={() => setIsAsking(true)}>
        Delete role
      </Button>
      <Dialog
        title={isEmpty ? `Delete ${role.name}?` : `${role.name} is in use`}
        open={isAsking}
        onClose={() => setIsAsking(false)}
      >
        <p>
          {isEmpty
            ? 'Nobody has this role. You cannot undo this.'
            : 'Give its members another role first. Then you can delete it.'}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          {isEmpty ? (
            <Button
              onClick={() => {
                setIsAsking(false);
                submit({ intent: 'delete' }, { method: 'post' });
              }}
            >
              Delete
            </Button>
          ) : null}
          <Button variant="secondary" onClick={() => setIsAsking(false)}>
            {isEmpty ? 'Keep it' : 'Close'}
          </Button>
        </div>
      </Dialog>
    </>
  );
}
