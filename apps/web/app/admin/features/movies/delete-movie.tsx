import { Button } from '@shelfspace/ui/button';
import { Dialog } from '@shelfspace/ui/dialog';
import { useState } from 'react';
import { useSubmit } from 'react-router';

export function DeleteMovie({ title }: { title: string }) {
  const [isAsking, setIsAsking] = useState(false);
  const submit = useSubmit();
  return (
    <>
      <Button variant="quiet" onClick={() => setIsAsking(true)}>
        Delete movie
      </Button>
      <Dialog
        title={`Delete ${title}?`}
        open={isAsking}
        onClose={() => setIsAsking(false)}
      >
        <p>
          This removes the movie, its credits, and its images. You cannot undo
          it.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button
            onClick={() => {
              setIsAsking(false);
              submit({ intent: 'delete' }, { method: 'post' });
            }}
          >
            Delete for good
          </Button>
          <Button variant="secondary" onClick={() => setIsAsking(false)}>
            Keep it
          </Button>
        </div>
      </Dialog>
    </>
  );
}
