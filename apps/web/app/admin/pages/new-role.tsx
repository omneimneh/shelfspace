import { RoleForm } from '../features/roles/role-form.tsx';
import { createRole } from '../features/roles/roles.server.ts';
import { useRoles } from '../features/roles/use-roles.ts';
import { adminMeta } from '../features/shell/admin-meta.ts';
import type { Route } from './+types/new-role';

export const meta = () => adminMeta('New role');

export const action = ({ request }: Route.ActionArgs) => createRole(request);

export default function NewRole({ actionData }: Route.ComponentProps) {
  const { ownPermissions } = useRoles();
  return (
    <RoleForm
      ownPermissions={ownPermissions}
      outcome={actionData}
      submit="Create role"
    />
  );
}
