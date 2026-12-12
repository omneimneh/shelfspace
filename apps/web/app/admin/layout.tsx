import { LoadingLine } from '@shelfspace/ui/loading-line';
import { MessagePage } from '@shelfspace/ui/message-page';
import { SkipLink } from '@shelfspace/ui/skip-link';
import {
  isRouteErrorResponse,
  Link,
  Outlet,
  useNavigation,
} from 'react-router';
import type { Route } from './+types/layout';
import { AdminHeader } from './features/shell/admin-header.tsx';
import { requireViewer } from './features/viewer/viewer.server.ts';
import { paths } from './paths.ts';

export async function loader({ request }: Route.LoaderArgs) {
  return { viewer: await requireViewer(request) };
}

export default function AdminLayout({ loaderData }: Route.ComponentProps) {
  const isLoading = useNavigation().state !== 'idle';
  return (
    <>
      <LoadingLine isLoading={isLoading} />
      <SkipLink target="content" />
      <AdminHeader viewer={loaderData.viewer} />
      <main id="content" tabIndex={-1} className="outline-none">
        <Outlet />
      </main>
    </>
  );
}

const messages = new Map([
  [403, ['No entry', 'Your role does not let you open this page.']],
  [404, ['Not here', 'We could not find this page.']],
]);

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const status = isRouteErrorResponse(error) ? error.status : 500;
  const [title = '', text] = messages.get(status) ?? [
    'Intermission',
    'Something went wrong on our side. Please try again in a moment.',
  ];
  return (
    <main>
      <title>{`${title} | Shelfspace admin`}</title>
      <meta name="robots" content="noindex" />
      <MessagePage
        title={title}
        action={<Link to={paths.site}>Back to the site</Link>}
      >
        {text}
      </MessagePage>
    </main>
  );
}
