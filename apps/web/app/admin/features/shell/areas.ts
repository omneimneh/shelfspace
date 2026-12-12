import { paths } from '../../paths.ts';
import type { Permission } from '../viewer/permissions.ts';

const areas: { name: string; to: string; needs: Permission }[] = [
  { name: 'Members', to: paths.members, needs: 'SEE_MEMBERS' },
  { name: 'Roles', to: paths.roles, needs: 'MANAGE_ROLES' },
];

/** The parts of admin that a member can open. The API checks this again. */
export const areasFor = (permissions: Permission[]) =>
  areas.filter(({ needs }) => permissions.includes(needs));
