import { GraphQLError } from 'graphql';
import type { Permission } from '../../database/generated/enums.ts';
import type { Context } from '../../graphql/builder.ts';
import type { Viewer } from './viewer.ts';

/** Returns the member, or refuses guests. */
export async function requireViewer(context: Context): Promise<Viewer> {
  const viewer = await context.viewer();
  if (!viewer)
    throw new GraphQLError('Sign in first.', {
      extensions: { code: 'UNAUTHENTICATED' },
    });
  return viewer;
}

/** Returns the member, or refuses when all of these permissions are missing. */
export async function requireAny(
  context: Context,
  permissions: Permission[],
): Promise<Viewer> {
  const viewer = await requireViewer(context);
  if (!permissions.some((name) => viewer.permissions.includes(name)))
    throw denied('Your role does not allow this.');
  return viewer;
}

export function requirePermission(context: Context, permission: Permission) {
  return requireAny(context, [permission]);
}

export function denied(message: string) {
  return new GraphQLError(message, { extensions: { code: 'FORBIDDEN' } });
}

/**
 * Nobody may give or take away a permission that they do not have.
 * Otherwise a helper could promote a friend, or remove an admin.
 */
export function coversAll(viewer: Viewer, permissions: Permission[]) {
  return permissions.every((name) => viewer.permissions.includes(name));
}
