import {
  createMovie,
  loadNewMovie,
} from '../features/movies/movie-form.server.ts';
import { MovieForm } from '../features/movies/movie-form.tsx';
import { adminMeta } from '../features/shell/admin-meta.ts';
import { AdminPage } from '../features/shell/admin-page.tsx';
import type { Route } from './+types/new-movie';

export const meta = () => adminMeta('Add movie');

export const loader = ({ request }: Route.LoaderArgs) => loadNewMovie(request);

export const action = ({ request }: Route.ActionArgs) => createMovie(request);

export default function NewMovie({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  return (
    <AdminPage
      title="Add movie"
      note="Start with a title, a year, and a genre. You can finish a draft later."
    >
      <MovieForm {...loaderData} outcome={actionData} />
    </AdminPage>
  );
}
