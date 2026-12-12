import { Logo } from '@shelfspace/ui/logo';
import { SearchField } from '@shelfspace/ui/search-field';
import { TopBar } from '@shelfspace/ui/top-bar';
import { Form, Link, NavLink } from 'react-router';
import { paths } from '../../paths.ts';
import type { Viewer } from '../account/viewer.ts';

export function SiteHeader({ viewer }: { viewer: Viewer | null }) {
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
      search={
        <Form action={paths.movies} role="search">
          <SearchField label="Search movies" name="q" />
        </Form>
      }
      action={
        viewer ? (
          <Link to={paths.lists}>{viewer.name}</Link>
        ) : (
          <Link to={paths.signIn(paths.home)}>Sign in</Link>
        )
      }
    />
  );
}
