import { NavLink } from 'react-router';
import { paths } from '../../paths.ts';
import type { Role } from './roles.server.ts';

export function RoleList({ roles }: { roles: Role[] }) {
  return (
    <nav aria-label="Roles">
      <ul className="grid gap-2.5">
        {roles.map(({ id, name, memberCount }) => (
          <li key={id}>
            <NavLink
              to={paths.role(id)}
              className="block rounded-control border-2 border-edge p-4 no-underline transition-colors hover:border-foreground aria-[current=page]:border-foreground aria-[current=page]:bg-foreground aria-[current=page]:text-background"
            >
              <strong className="block text-lg leading-tight font-extrabold wrap-anywhere">
                {name}
              </strong>
              <span className="mt-1 block text-[15px]">
                {memberCount === 1 ? '1 member' : `${memberCount} members`}
              </span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
