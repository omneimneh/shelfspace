import { Button } from '@shelfspace/ui/button';
import { Plus } from '@shelfspace/ui/icons';
import { Link, Outlet } from 'react-router';
import { RoleList } from '../features/roles/role-list.tsx';
import { loadRoles } from '../features/roles/roles.server.ts';
import { AdminPage } from '../features/shell/admin-page.tsx';
import { paths } from '../paths.ts';
import type { Route } from './+types/roles';

export const loader = ({ request }: Route.LoaderArgs) => loadRoles(request);

export default function Roles({ loaderData }: Route.ComponentProps) {
  return (
    <AdminPage
      title="Roles"
      note="Changes reach members right away. You can only give permissions that you have."
      action={
        <Button asChild>
          <Link to={paths.newRole}>
            <Plus aria-hidden="true" />
            New role
          </Link>
        </Button>
      }
    >
      <div className="mt-8 grid items-start gap-x-10 gap-y-8 lg:grid-cols-[320px_minmax(0,1fr)]">
        <RoleList roles={loaderData.roles} />
        <Outlet context={loaderData} />
      </div>
    </AdminPage>
  );
}
