import type { graphql } from '@shelfspace/api-client/graphql';

export type Permission = ReturnType<typeof graphql.scalar<'Permission'>>;

type Description = { permission: Permission; name: string; detail: string };

export const permissionGroups: { name: string; items: Description[] }[] = [
  {
    name: 'Catalog',
    items: [
      {
        permission: 'EDIT_MOVIES',
        name: 'Edit movies',
        detail: 'Add, change, and import movies as drafts.',
      },
      {
        permission: 'PUBLISH_MOVIES',
        name: 'Publish movies',
        detail: 'Show movies to visitors, or hide them.',
      },
      {
        permission: 'DELETE_MOVIES',
        name: 'Delete movies',
        detail: 'Remove a movie and its details for good.',
      },
    ],
  },
  {
    name: 'People',
    items: [
      {
        permission: 'SEE_MEMBERS',
        name: 'See members',
        detail: 'View names and email addresses.',
      },
      {
        permission: 'MANAGE_MEMBERS',
        name: 'Manage members',
        detail: 'Change roles, and suspend or restore members.',
      },
      {
        permission: 'MANAGE_ROLES',
        name: 'Manage roles',
        detail: 'Create roles and choose what they can do.',
      },
    ],
  },
];

const all = permissionGroups.flatMap(({ items }) => items);

/** Sums up a role in one line, such as "Edit movies, publish movies." */
export function describeRole(permissions: Permission[]) {
  if (permissions.length === 0) return 'Keeps lists. Cannot open admin.';
  if (permissions.length === all.length) return 'Can do everything.';
  const names = all
    .filter(({ permission }) => permissions.includes(permission))
    .map(({ name }) => name.toLowerCase())
    .join(', ');
  return `${names.charAt(0).toUpperCase()}${names.slice(1)}.`;
}

/** Keeps the real permissions from a form, and drops any other text. */
export function readPermissions(values: FormDataEntryValue[]) {
  return all
    .map(({ permission }) => permission)
    .filter((permission) => values.includes(permission));
}
