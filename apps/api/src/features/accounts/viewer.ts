import type { Permission } from '../../database/generated/enums.ts';
import type { Database } from '../../database/database.ts';
import type { Auth } from './auth.ts';

/** The person behind a request. */
export type Viewer = {
  id: string;
  name: string;
  role: string;
  permissions: Permission[];
};

/** Reads the role on every request, so changes work at once. */
export async function findViewer(
  auth: Auth,
  database: Database,
  headers: Headers,
): Promise<Viewer | null> {
  if (!headers.has('cookie')) return null;
  const session = await auth.api.getSession({ headers });
  if (!session) return null;
  const user = await database.user.findUnique({
    where: { id: session.user.id, suspendedAt: null },
    select: { id: true, name: true, role: true },
  });
  return (
    user && {
      id: user.id,
      name: user.name,
      role: user.role.name,
      permissions: user.role.permissions,
    }
  );
}
