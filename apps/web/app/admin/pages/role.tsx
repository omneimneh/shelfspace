import { data } from 'react-router';
import { DeleteRole } from '../features/roles/delete-role.tsx';
import { RoleForm } from '../features/roles/role-form.tsx';
import { changeRole, loadRoles } from '../features/roles/roles.server.ts';
import { adminMeta } from '../features/shell/admin-meta.ts';
import type { Route } from './+types/role';

export const meta = ({ loaderData }: Route.MetaArgs) =>
  adminMeta(loaderData ? `${loaderData.role.name} role` : 'Role');

export async function loader({ request, params }: Route.LoaderArgs) {
  const { roles, ownPermissions } = await loadRoles(request);
  const role = roles.find(({ id }) => id === params.roleId);
  if (!role) throw data(null, { status: 404 });
  return { role, ownPermissions };
}

export const action = ({ request, params }: Route.ActionArgs) =>
  changeRole(request, params.roleId);

export default function Role({ loaderData, actionData }: Route.ComponentProps) {
  const { role, ownPermissions } = loaderData;
  return (
    <RoleForm
      key={role.id}
      role={role}
      ownPermissions={ownPermissions}
      outcome={actionData}
      submit="Save role"
    >
      <DeleteRole role={role} />
    </RoleForm>
  );
}
