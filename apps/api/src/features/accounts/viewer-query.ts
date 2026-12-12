import { Permission } from '../../database/generated/enums.ts';
import { builder } from '../../graphql/builder.ts';
import type { Viewer } from './viewer.ts';

export const PermissionType = builder.enumType(Permission, {
  name: 'Permission',
});

export const ViewerType = builder.objectRef<Viewer>('Viewer').implement({
  description: 'The member who is signed in.',
  fields: (t) => ({
    name: t.exposeString('name'),
    role: t.exposeString('role'),
    permissions: t.field({
      type: [PermissionType],
      description: 'What the member may do. The API checks this again.',
      resolve: ({ permissions }) => permissions,
    }),
  }),
});

builder.queryField('viewer', (t) =>
  t.field({
    type: ViewerType,
    nullable: true,
    resolve: (_root, _args, { viewer }) => viewer(),
  }),
);
