import { Button } from '@shelfspace/ui/button';
import { DeleteMovie } from '../features/movies/delete-movie.tsx';
import {
  changeMovie,
  loadMovie,
} from '../features/movies/movie-form.server.ts';
import { MovieForm } from '../features/movies/movie-form.tsx';
import { describeGaps } from '../features/movies/statuses.ts';
import { adminMeta } from '../features/shell/admin-meta.ts';
import { AdminPage } from '../features/shell/admin-page.tsx';
import { paths } from '../paths.ts';
import type { Route } from './+types/movie';

export const meta = ({ loaderData }: Route.MetaArgs) =>
  adminMeta(loaderData?.movie.title ?? 'Movie');

export const loader = ({ request, params }: Route.LoaderArgs) =>
  loadMovie(request, params.movieId);

export const action = ({ request, params }: Route.ActionArgs) =>
  changeMovie(request, params.movieId);

export default function EditMovie({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const { movie, permissions } = loaderData;
  const isLive = movie.status === 'PUBLISHED';
  return (
    <AdminPage
      title={movie.title}
      note={
        isLive
          ? 'This movie is live. Visitors see your changes right away.'
          : `Visitors cannot see this draft. ${describeGaps(movie.gaps)}.`
      }
      action={
        isLive ? (
          <Button variant="secondary" asChild>
            <a href={paths.siteMovie(movie.slug)}>View on site</a>
          </Button>
        ) : undefined
      }
    >
      <MovieForm
        // A saved poster replaces the picked file.
        key={`${movie.id}${movie.poster?.src ?? ''}`}
        {...loaderData}
        outcome={actionData}
      >
        {permissions.includes('DELETE_MOVIES') ? (
          <DeleteMovie title={movie.title} />
        ) : null}
      </MovieForm>
    </AdminPage>
  );
}
