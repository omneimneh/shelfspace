import { graphql, type ResultOf } from '@shelfspace/api-client/graphql';
import { FixableError } from '@shelfspace/api-client/request.server';
import { redirect } from 'react-router';
import { paths } from '../../paths.ts';
import { ask } from '../viewer/ask.server.ts';
import { readPermissions } from '../viewer/permissions.ts';

const RolesQuery = graphql(`
  query Roles {
    viewer {
      permissions
    }
    roles {
      id
      name
      permissions
      memberCount
      isFixed
      canGrant
    }
  }
`);

export type Role = ResultOf<typeof RolesQuery>['roles'][number];

export async function loadRoles(request: Request) {
  const { viewer, roles } = await ask(request, RolesQuery, {});
  return { roles, ownPermissions: viewer?.permissions ?? [] };
}

const CreateRole = graphql(`
  mutation CreateRole($role: RoleInput!) {
    createRole(role: $role) {
      id
    }
  }
`);
const UpdateRole = graphql(`
  mutation UpdateRole($id: ID!, $role: RoleInput!) {
    updateRole(id: $id, role: $role) {
      name
    }
  }
`);
const DeleteRole = graphql(`
  mutation DeleteRole($id: ID!) {
    deleteRole(id: $id)
  }
`);

/** What happened. A problem needs a change before it can be saved. */
export type Outcome = { note?: string; problem?: string };

export function createRole(request: Request) {
  return explainProblems(async () => {
    const role = readRole(await request.formData());
    const { createRole } = await ask(request, CreateRole, { role });
    return redirect(paths.role(createRole.id));
  });
}

export function changeRole(request: Request, id: string) {
  return explainProblems(async () => {
    const form = await request.formData();
    if (form.get('intent') === 'delete') {
      await ask(request, DeleteRole, { id });
      return redirect(paths.roles);
    }
    const role = readRole(form);
    const { updateRole } = await ask(request, UpdateRole, { id, role });
    return { note: `Saved ${updateRole.name}.` };
  });
}

function readRole(form: FormData) {
  return {
    name: String(form.get('name') ?? ''),
    permissions: readPermissions(form.getAll('permission')),
  };
}

async function explainProblems(
  run: () => Promise<Response | Outcome>,
): Promise<Response | Outcome> {
  try {
    return await run();
  } catch (error) {
    if (error instanceof FixableError) return { problem: error.message };
    throw error;
  }
}
