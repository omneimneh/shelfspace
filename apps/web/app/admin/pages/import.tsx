import { Link, useNavigation, useSubmit } from 'react-router';
import { loadImport } from '../features/import/find-movies.server.ts';
import { ImportBoard } from '../features/import/import-board.tsx';
import { ImportSource } from '../features/import/import-source.tsx';
import { runImport } from '../features/import/run-import.server.ts';
import { adminMeta } from '../features/shell/admin-meta.ts';
import { AdminPage } from '../features/shell/admin-page.tsx';
import { paths } from '../paths.ts';
import type { Route } from './+types/import';

export const meta = () => adminMeta('Import');

export const loader = ({ request }: Route.LoaderArgs) => loadImport(request);

export const action = ({ request }: Route.ActionArgs) => runImport(request);

const HELP =
  'Imports start as drafts, so nothing goes live until you publish it.';

export default function Import({
  loaderData,
  actionData,
}: Route.ComponentProps) {
  const { source, text, problem } = loaderData;
  const isBusy = useNavigation().state !== 'idle';
  const submit = useSubmit();
  const found = actionData?.found ?? loaderData.found;
  const problems = [problem, ...(actionData?.problems ?? [])].filter(Boolean);
  return (
    <AdminPage title="Import" note={actionData?.note ?? HELP}>
      {actionData?.note ? (
        <p className="mt-2">
          <Link to={`${paths.movies}?status=Drafts`} className="underline">
            See your drafts
          </Link>
        </p>
      ) : null}
      <ImportSource source={source} text={text} isBusy={isBusy} />
      {problems.length ? (
        <ul role="alert" className="mt-6 text-danger">
          {problems.map((problem) => (
            <li key={problem}>{problem}</li>
          ))}
        </ul>
      ) : null}
      {found ? (
        <ImportBoard
          // Choices start again for another list, and after an import.
          key={found.map(({ key, match }) => key + (match?.kind ?? '')).join()}
          found={found}
          isBusy={isBusy}
          onImport={(orders) =>
            submit({ orders: JSON.stringify(orders) }, { method: 'post' })
          }
        />
      ) : null}
    </AdminPage>
  );
}
