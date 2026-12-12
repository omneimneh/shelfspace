import { Button } from '@shelfspace/ui/button';
import type { ReactNode } from 'react';
import { Form, useNavigation } from 'react-router';
import type { Permission } from '../viewer/permissions.ts';
import { MovieFields } from './movie-fields.tsx';
import type { EditedMovie, FormOutcome } from './movie-form.server.ts';
import { PosterFields } from './poster-fields.tsx';

export type MovieFormProps = {
  /** Leave it out for a new movie. */
  movie?: EditedMovie;
  genres: string[];
  permissions: Permission[];
  outcome: FormOutcome | undefined;
  /** Goes next to the submit buttons. */
  children?: ReactNode;
};

export function MovieForm({
  movie,
  genres,
  permissions,
  outcome,
  children,
}: MovieFormProps) {
  const isLive = movie?.status === 'PUBLISHED';
  const canPublish = permissions.includes('PUBLISH_MOVIES');
  // A change to a live movie reaches visitors at once, so it needs both.
  const canEdit =
    permissions.includes('EDIT_MOVIES') && (!isLive || canPublish);
  return (
    <Form method="post" encType="multipart/form-data" className="mt-8">
      {canEdit ? null : (
        <p className="mb-6">
          {isLive
            ? 'Only people who can edit and publish can change a live movie.'
            : 'Your role cannot change movies.'}
        </p>
      )}
      <fieldset
        disabled={!canEdit}
        className="grid items-start gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)]"
      >
        <MovieFields
          movie={movie}
          genres={genres}
          disabled={!canEdit}
          hasProblem={Boolean(outcome?.problem)}
        />
        <PosterFields
          poster={movie?.poster}
          upload={outcome?.upload || undefined}
          disabled={!canEdit}
          hasProblem={Boolean(outcome?.problem)}
        />
      </fieldset>
      <p
        role="status"
        className={`mt-6 min-h-6 ${outcome?.problem ? 'text-danger' : 'text-accent'}`}
      >
        {outcome?.problem ?? outcome?.note}
      </p>
      <div className="mt-2 flex flex-wrap gap-3">
        {canEdit ? (
          <SaveButtons isLive={isLive} canPublish={canPublish} />
        ) : null}
        {children}
      </div>
    </Form>
  );
}

type SaveButtonsProps = { isLive: boolean; canPublish: boolean };

function SaveButtons({ isLive, canPublish }: SaveButtonsProps) {
  const isBusy = useNavigation().state !== 'idle';
  return (
    <>
      <Button
        type="submit"
        name="intent"
        value="save"
        variant={canPublish && !isLive ? 'secondary' : 'primary'}
        disabled={isBusy}
      >
        {isLive ? 'Save changes' : 'Save draft'}
      </Button>
      {canPublish ? (
        <Button
          type="submit"
          name="intent"
          value={isLive ? 'unpublish' : 'publish'}
          variant={isLive ? 'secondary' : 'primary'}
          disabled={isBusy}
        >
          {isLive ? 'Save and unpublish' : 'Save and publish'}
        </Button>
      ) : null}
    </>
  );
}
