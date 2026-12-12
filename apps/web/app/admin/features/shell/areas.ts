import { paths } from '../../paths.ts';
import type { Permission } from '../viewer/permissions.ts';

const areas: { name: string; to: string; needs: Permission[] }[] = [
  {
    name: 'Movies',
    to: paths.movies,
    needs: ['EDIT_MOVIES', 'PUBLISH_MOVIES', 'DELETE_MOVIES'],
  },
  { name: 'Import', to: paths.import, needs: ['EDIT_MOVIES'] },
  { name: 'Members', to: paths.members, needs: ['SEE_MEMBERS'] },
  { name: 'Roles', to: paths.roles, needs: ['MANAGE_ROLES'] },
];

/** The parts of admin that a member can open, with any permission it needs. The API checks this again. */
export const areasFor = (permissions: Permission[]) =>
  areas.filter(({ needs }) =>
    needs.some((permission) => permissions.includes(permission)),
  );
