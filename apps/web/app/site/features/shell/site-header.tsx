import { DropdownMenu } from '@shelfspace/ui/dropdown-menu';
import { User } from '@shelfspace/ui/icons';
import { Logo } from '@shelfspace/ui/logo';
import { TopBar } from '@shelfspace/ui/top-bar';
import { Link, NavLink, useLocation, useSubmit } from 'react-router';
import { paths } from '../../paths.ts';
import type { Viewer } from '../account/viewer.ts';
import { MovieSearch } from '../search/movie-search.tsx';

export function SiteHeader({ viewer }: { viewer: Viewer | null }) {
  const submit = useSubmit();
  const { pathname, search } = useLocation();
  const links = [
    { name: 'Browse', to: paths.movies },
    { name: 'Spin the reel', to: paths.reel },
    { name: 'My lists', to: paths.lists },
    ...(viewer?.canOpenAdmin ? [{ name: 'Admin', to: paths.admin }] : []),
  ];
  return (
    <TopBar
      home={
        <Link to={paths.home}>
          <Logo />
        </Link>
      }
      links={links.map(({ name, to }) => (
        <NavLink key={to} to={to}>
          {name}
        </NavLink>
      ))}
      search={<MovieSearch />}
      page={pathname + search}
      action={
        viewer ? (
          <DropdownMenu
            label={viewer.name}
            icon={<User aria-hidden="true" />}
            items={[
              {
                text: 'My lists',
                link: <Link to={paths.lists}>My lists</Link>,
              },
              {
                text: 'Sign out',
                onSelect: () =>
                  submit(null, { method: 'post', action: paths.signOut }),
              },
            ]}
          />
        ) : (
          <Link to={paths.signIn()}>Sign in</Link>
        )
      }
    />
  );
}
