import { DropdownMenu } from '@shelfspace/ui/dropdown-menu';
import { User } from '@shelfspace/ui/icons';
import { Logo } from '@shelfspace/ui/logo';
import { TopBar } from '@shelfspace/ui/top-bar';
import { Link, NavLink, useSubmit } from 'react-router';
import { paths } from '../../paths.ts';
import { areasFor } from './areas.ts';
import type { Permission } from '../viewer/permissions.ts';

export type AdminHeaderProps = {
  viewer: { name: string; permissions: Permission[] };
};

export function AdminHeader({ viewer }: AdminHeaderProps) {
  const submit = useSubmit();
  return (
    <TopBar
      home={
        <Link to={paths.home} aria-label="Shelfspace admin">
          <Logo />
        </Link>
      }
      links={areasFor(viewer.permissions).map(({ name, to }) => (
        <NavLink key={to} to={to}>
          {name}
        </NavLink>
      ))}
      action={
        <DropdownMenu
          label={viewer.name}
          icon={<User aria-hidden="true" />}
          items={[
            { text: 'View site', link: <Link to={paths.site}>View site</Link> },
            {
              text: 'Sign out',
              onSelect: () =>
                submit(null, { method: 'post', action: paths.signOut }),
            },
          ]}
        />
      }
    />
  );
}
