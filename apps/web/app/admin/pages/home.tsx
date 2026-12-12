import { redirect } from 'react-router';
import { adminMeta } from '../features/shell/admin-meta.ts';
import { AdminPage } from '../features/shell/admin-page.tsx';
import { areasFor } from '../features/shell/areas.ts';
import { requireViewer } from '../features/viewer/viewer.server.ts';
import type { Route } from './+types/home';

export const meta = () => adminMeta('Admin');

/** Opens the first area that the member can use. */
export async function loader({ request }: Route.LoaderArgs) {
  const { permissions } = await requireViewer(request);
  const [first] = areasFor(permissions);
  if (first) throw redirect(first.to);
  return null;
}

export default function AdminHome() {
  return (
    <AdminPage
      title="Admin"
      note="Your role cannot open any page yet. Ask an admin for access."
    />
  );
}
